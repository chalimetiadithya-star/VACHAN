import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { scryptSync } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";
import { NextRequest } from "next/server";
import { POST } from "../app/api/[action]/route";
async function main() {
  const db = new PGlite();
  const originalFetch = globalThis.fetch;
  try {
    await db.exec(
      "create role anon;create role authenticated;create role service_role bypassrls;",
    );
    for (const name of readdirSync("supabase/migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort())
      await db.exec(readFileSync("supabase/migrations/" + name, "utf8"));
    await db.exec(
      "insert into vachan.reports(report_key,title,filename,data,ready) values('synthetic','Private synthetic report','test.docx',decode('504b0304','hex'),true)",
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
    assert.equal((await call("dashboard", {})).status, 401);
    const dash = (await call("dashboard", {}, cookie)).data;
    assert.equal(dash.events.length, 8);
    assert.equal(dash.colleges, 1);
    assert.equal(dash.registrations, 1);

    assert.equal((await call("listReports", {})).status, 401);
    const reports = await call("listReports", {}, cookie);
    assert.equal(reports.status, 200);
    assert.equal(reports.data.reports.length, 1);
    assert.equal(reports.data.reports[0].data, undefined);
    const reportID = reports.data.reports[0].id;
    assert.equal((await call("reportDownload", { id: reportID })).status, 401);
    assert.equal(
      (await call("reportDownload", { id: reportID }, "vachan=invalid")).status,
      401,
    );
    const file = await call("reportDownload", { id: reportID }, cookie);
    assert.equal(file.status, 200);
    assert.equal(
      Buffer.from(file.data.data, "base64").toString("hex"),
      "504b0304",
    );
    assert.equal(
      (
        await call(
          "reportDownload",
          { id: reportID },
          cookie,
          "https://foreign.invalid",
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await call(
          "reportDownload",
          { id: "c77f93a6-633c-4ffe-8d10-cc49620c1c9d" },
          cookie,
        )
      ).status,
      404,
    );
    const event = {
      slug: "phase6-synthetic",
      content: {
        name: "Synthetic event",
        month: "December",
        category: "Debate",
        description: "A test",
        skills: [],
        color: "#d4af37",
      },
      status: "projected",
      eventDate: null,
      venue: "Test venue",
      questions: [
        {
          id: "b1dcae09-3acd-4b46-9b34-123456789abc",
          label: "Team name",
          required: true,
        },
      ],
      accepting: true,
      deadline: new Date(Date.now() + 86400000).toISOString(),
      capacity: 1,
    };
    assert.equal((await call("saveEvent", event)).status, 401);
    assert.equal((await call("saveEvent", event, cookie)).status, 200);
    assert.equal(
      (await call("availability", { slug: event.slug })).data.questions.length,
      1,
    );
    const newP = { ...p, slug: event.slug };
    assert.equal((await call("register", newP)).status, 400);
    const answer = { [event.questions[0].id]: "Test Team" };
    const reg = await call("register", { ...newP, answers: answer });
    assert.equal(reg.status, 201);
    const found = (
      await call(
        "participants",
        { slug: event.slug, query: "example college", filter: "active" },
        cookie,
      )
    ).data.participants;
    assert.equal(found[0].answers[0].answer, "Test Team");
    assert.equal(
      (
        await call(
          "participantUpdate",
          { id: reg.data.id, operation: "attend" },
          cookie,
        )
      ).status,
      200,
    );
    assert.equal(
      (
        await call(
          "participants",
          { slug: event.slug, filter: "attended" },
          cookie,
        )
      ).data.participants.length,
      1,
    );
    assert.equal(
      (
        await call(
          "participantUpdate",
          { id: reg.data.id, operation: "cancel" },
          cookie,
        )
      ).status,
      200,
    );
    assert.equal(
      (await call("register", { ...newP, answers: answer })).status,
      201,
    );
    assert.equal(
      (await call("archiveEvent", { slug: event.slug, archived: true }, cookie))
        .status,
      200,
    );
    assert.equal(
      (await call("availability", { slug: event.slug })).data.open,
      false,
    );
    const rpc = async (op: string, payload: object = {}) =>
      (
        await db.query<{ result: any }>(
          "select public.vachan_api($1,$2) result",
          [op, JSON.stringify(payload)],
        )
      ).rows[0].result;
    assert.equal(
      (await rpc("publicData")).events.some((e: any) => e.slug === event.slug),
      false,
    );
    assert.equal(
      (
        await call(
          "saveContent",
          { kind: "album", title: "Test album", body: "Synthetic" },
          cookie,
        )
      ).status,
      200,
    );
    const album = (await rpc("publicData")).content.find(
      (c: any) => c.kind === "album",
    );
    assert.equal(
      (
        await call(
          "saveContent",
          {
            kind: "album",
            title: "Private when archived",
            body: "Synthetic",
            eventSlug: event.slug,
          },
          cookie,
        )
      ).status,
      200,
    );
    const hiddenAlbum = (await call("dashboard", {}, cookie)).data.content.find(
      (c: any) => c.event_slug === event.slug,
    );
    assert.ok(hiddenAlbum);
    assert.equal(
      (await rpc("publicData")).content.some(
        (c: any) => c.id === hiddenAlbum.id,
      ),
      false,
    );
    assert.equal(
      JSON.stringify(await rpc("publicData")).includes(
        "Private synthetic report",
      ),
      false,
    );
    const img = await sharp({
      create: { width: 8, height: 8, channels: 3, background: "#d4af37" },
    })
      .png()
      .toBuffer();
    assert.equal(
      (
        await call("uploadImage", {
          album: album.id,
          caption: "Test",
          data: img.toString("base64"),
        })
      ).status,
      401,
    );
    const upload = await call(
      "uploadImage",
      { album: album.id, caption: "Test", data: img.toString("base64") },
      cookie,
    );
    assert.equal(upload.status, 200);
    const archivedPhoto = await call(
      "uploadImage",
      {
        album: hiddenAlbum.id,
        caption: "Test hidden",
        data: img.toString("base64"),
      },
      cookie,
    );
    assert.equal(archivedPhoto.status, 200);
    assert.equal(
      (await rpc("image", { id: archivedPhoto.data.id })).data,
      null,
    );
    assert.equal(
      (await rpc("publicData")).photos.some(
        (p: any) => p.id === archivedPhoto.data.id,
      ),
      false,
    );

    assert.equal(
      (
        await sharp(
          Buffer.from(
            (await rpc("image", { id: upload.data.id })).data,
            "base64",
          ),
        ).metadata()
      ).format,
      "jpeg",
    );
    assert.equal(
      (await call("deleteContent", { id: album.id }, cookie)).status,
      200,
    );
    assert.equal((await rpc("image", { id: upload.data.id })).data, null);
    assert.equal(
      (
        await call(
          "saveContent",
          { kind: "announcement", title: "Example", body: "Test" },
          cookie,
        )
      ).status,
      200,
    );
    assert.equal((await rpc("publicData")).content[0].title, "Example");
    assert.equal(
      (await call("review", { id: list[0].id, status: "Submitted" }, cookie))
        .status,
      200,
    );
    assert.equal((await call("logout", {}, cookie)).status, 200);
    assert.equal((await call("session", {}, cookie)).status, 401);
    assert.equal(
      (await call("reportDownload", { id: reportID }, cookie)).status,
      401,
    );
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
