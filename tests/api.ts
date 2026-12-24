import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { scryptSync } from "node:crypto";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { POST } from "../app/api/[action]/route";
async function main() {
  const db = new PGlite();
  const originalFetch = globalThis.fetch;
  try {
    await db.exec(
      "create role anon;create role authenticated;create role service_role bypassrls;",
    );
    await db.exec(
      readFileSync("supabase/migrations/202612250001_vachan.sql", "utf8"),
    );
    await db.exec("set role service_role");
    const salt = "00".repeat(16),
      password = "synthetic-test-only";
    Object.assign(process.env, {
      SUPABASE_URL: "https://mock.invalid",
      SUPABASE_SECRET_KEY: "test-key",
      CORE_PASSWORD_HASH:
        salt + ":" + scryptSync(password, salt, 64).toString("hex"),
      CORE_MEMBERS: "Synthetic member",
      APP_ORIGIN: "http://localhost",
    });
    globalThis.fetch = async (input, init) => {
      assert.equal(
        String(input),
        "https://mock.invalid/rest/v1/rpc/vachan_api",
      );
      assert.equal(new Headers(init?.headers).get("apikey"), "test-key");
      const body = JSON.parse(String(init?.body));
      const r = await db.query<{ result: unknown }>(
        "select public.vachan_api($1,$2) result",
        [body.op, JSON.stringify(body.payload)],
      );
      return Response.json(r.rows[0].result);
    };
    const call = async (
      action: string,
      body: object,
      cookie?: string,
      origin = "http://localhost",
    ) => {
      const response = await POST(
        new NextRequest("http://localhost/api/" + action, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin,
            ...(cookie ? { cookie } : {}),
          },
          body: JSON.stringify(body),
        }),
        { params: Promise.resolve({ action }) },
      );
      return {
        status: response.status,
        data: await response.json(),
        cookie: response.cookies.get("vachan")?.value,
        header: response.headers.get("set-cookie"),
      };
    };
    assert.equal((await call("register", {})).status, 400);
    assert.equal(
      (await call("ideas", {}, undefined, "https://foreign.invalid")).status,
      403,
    );
    assert.equal(
      (await call("participants", { slug: "jeopardy" })).status,
      401,
    );
    assert.equal(
      (await call("login", { member: "Synthetic member", password: "wrong" }))
        .status,
      401,
    );
    const login = await call("login", { member: "Synthetic member", password });
    assert.equal(login.status, 200);
    assert.ok(login.cookie);
    assert.match(login.header || "", /HttpOnly/i);
    assert.match(login.header || "", /SameSite=strict/i);
    const cookie = "vachan=" + login.cookie;
    const settings = await call(
      "eventSettings",
      {
        slug: "jeopardy",
        accepting: true,
        deadline: new Date(Date.now() + 86400000).toISOString(),
        capacity: 1,
      },
      cookie,
    );
    assert.equal(settings.status, 200);
    assert.equal(
      (await call("availability", { slug: "jeopardy" })).data.open,
      true,
    );
    const p = {
      slug: "jeopardy",
      name: "Synthetic tester",
      college: "Example College",
      email: "test@example.org",
      phone: "0000000000",
    };
    assert.match((await call("register", p)).data.id, /^[a-f0-9-]{36}$/);
    assert.equal(
      (await call("register", { ...p, email: "second@example.org" })).status,
      409,
    );
    const idea = await call("ideas", {
      title: "Sample",
      description: "Synthetic",
      category: "Other ideas",
    });
    assert.equal(idea.status, 201);
    assert.match(idea.data.code, /^[a-f0-9]{48}$/);
    assert.equal(
      (await call("track", { code: idea.data.code })).data.status,
      "Submitted",
    );
    const list = (await call("listIdeas", {}, cookie)).data.ideas;
    assert.equal(list[0].author, null);
    assert.equal(list[0].token_hash, undefined);
    assert.equal(
      (await call("review", { id: list[0].id, status: "Approved" }, cookie))
        .status,
      200,
    );
    assert.equal(
      (await call("track", { code: idea.data.code })).data.status,
      "Approved",
    );
    assert.equal(
      (await call("participants", { slug: "jeopardy" }, cookie)).data
        .participants.length,
      1,
    );
    assert.equal((await call("logout", {}, cookie)).status, 200);
    assert.equal((await call("session", {}, cookie)).status, 401);
    console.log(
      "API integration tests passed using isolated PostgreSQL and a test RPC adapter",
    );
  } finally {
    globalThis.fetch = originalFetch;
    await db.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
