import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { events } from "@/lib/content";
const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const text = (max: number) => z.string().trim().min(1).max(max);
const slug = text(80).refine((s) => events.some((e) => e.slug === s));
const code = z.string().regex(/^[a-f0-9]{48}$/);
const offset = z.number().int().min(0).max(100000).optional();
const schema = {
  availability: z.object({ slug }),
  register: z.object({
    slug,
    name: text(100),
    college: text(160),
    email: z.email().max(254),
    phone: z.string().regex(/^\+?[0-9]{7,15}$/),
  }),
  ideas: z.object({
    title: text(120),
    description: text(3000),
    category: z.enum([
      "Event ideas",
      "New initiatives",
      "Club improvement",
      "Collaborations",
      "Creative suggestions",
      "Other ideas",
    ]),
    author: text(100).optional(),
  }),
  track: z.object({ code }),
  login: z.object({ member: text(100), password: z.string().min(1).max(256) }),
  session: z.object({}),
  logout: z.object({}),
  participants: z.object({ slug, offset }),
  listIdeas: z.object({ offset }),
  eventSettings: z
    .object({
      slug,
      accepting: z.boolean(),
      deadline: z.iso.datetime({ offset: true }).nullable(),
      capacity: z.number().int().min(1).max(10000).nullable(),
    })
    .refine(
      (p) => !p.accepting || (p.deadline !== null && p.capacity !== null),
    ),
  review: z.object({
    id: z.uuid(),
    status: z.enum([
      "Under Review",
      "Approved",
      "Rejected",
      "In Progress",
      "Implemented",
    ]),
  }),
};
function reply(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  if (!Object.hasOwn(schema, action))
    return reply({ error: "Unknown action" }, 404);
  const origin = req.headers.get("origin");
  if (
    (origin && origin !== (process.env.APP_ORIGIN || req.nextUrl.origin)) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "Invalid request" }, 403);
  const {
    SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: key,
    CORE_PASSWORD_HASH: secret,
    CORE_MEMBERS: names,
  } = process.env;
  if (!url || !key)
    return reply({ error: "Club services are awaiting configuration." }, 503);
  if (Number(req.headers.get("content-length")) > 20000)
    return reply({ error: "Request too large" }, 413);
  let raw: unknown;
  try {
    const reader = req.body?.getReader();
    if (!reader) throw new Error("Missing request body");
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 20000) {
        await reader.cancel();
        return reply({ error: "Request too large" }, 413);
      }
      chunks.push(value);
    }
    raw = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return reply({ error: "Invalid JSON" }, 400);
  }
  const parsed = schema[action as keyof typeof schema].safeParse(raw);
  if (!parsed.success)
    return reply({ error: "Check the form details and try again." }, 400);
  const p = parsed.data as Record<string, unknown>;
  async function db(op: string, payload: object) {
    const res = await fetch(url + "/rest/v1/rpc/vachan_api", {
      method: "POST",
      headers: {
        apikey: key!,
        ...(key!.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ op, payload }),
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw Error("Database unavailable");
    return res.json();
  }
  try {
    const ip = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for") || "shared"
      : "local";
    if (
      action !== "availability" &&
      !(
        await db("limit", {
          bucket: hash(action + ":" + ip + ":" + key),
          max: action === "login" ? 8 : 30,
        })
      ).allowed
    )
      return reply(
        { error: "Too many attempts. Try again in ten minutes." },
        429,
      );
    const token = randomBytes(24).toString("hex");
    if (action === "login") {
      if (!secret || !names)
        return reply({ error: "Core access is awaiting configuration." }, 503);
      const [salt, digest] = secret.split(":");
      if (
        !/^[a-f0-9]{32}$/.test(salt) ||
        !/^(?:[a-f0-9]{2}){64}$/.test(digest ?? "")
      )
        return reply({ error: "Core access is awaiting configuration." }, 503);
      const derived = (await promisify(scrypt)(
        String(p.password),
        salt,
        64,
      )) as Buffer;
      if (
        !timingSafeEqual(derived, Buffer.from(digest, "hex")) ||
        !names.split("|").includes(String(p.member))
      )
        return reply({ error: "Check your name and password." }, 401);
      await db("login", { member: p.member, hash: hash(token + secret) });
      const response = reply({ ok: true });
      response.cookies.set("vachan", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: req.nextUrl.protocol === "https:" || !!process.env.VERCEL,
        path: "/",
        maxAge: 28800,
      });
      return response;
    }
    if (
      [
        "session",
        "logout",
        "participants",
        "review",
        "listIdeas",
        "eventSettings",
      ].includes(action)
    ) {
      const cookie = req.cookies.get("vachan")?.value;
      if (!cookie || !secret) return reply({ error: "Sign in required." }, 401);
      const data = await db(action, {
        hash: hash(cookie + secret),
        ...p,
      });
      if (data.denied) return reply({ error: "Session expired." }, 401);
      if (data.updated === false)
        return reply(
          {
            error:
              "Update could not be applied. Check the event date and capacity or idea ID.",
          },
          409,
        );
      const response = reply(data);
      if (action === "logout") response.cookies.delete("vachan");
      return response;
    }
    if (action === "ideas") {
      await db(action, { ...p, hash: hash(token) });
      return reply({ code: token }, 201);
    }
    if (action === "track") {
      const data = await db(action, { hash: hash(String(p.code)) });
      return data.status
        ? reply(data)
        : reply({ error: "Tracking code not found." }, 404);
    }
    const data = await db(action, p);
    if (action === "register" && !data.id)
      return reply(
        {
          error: data.open
            ? "This email is already registered."
            : "Registration is closed or full.",
        },
        409,
      );
    return reply(data, action === "register" ? 201 : 200);
  } catch {
    return reply(
      {
        error:
          "Club services are temporarily unavailable. Please try again later.",
      },
      503,
    );
  }
}
