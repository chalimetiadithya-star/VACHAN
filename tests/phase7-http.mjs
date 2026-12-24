// Production-runtime smoke test against isolated PostgreSQL. No real credentials or live writes.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { scryptSync } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";
const db = new PGlite();
let backend, website;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await db.exec(
    "create role anon;create role authenticated;create role service_role bypassrls;",
  );
  for (const name of readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(readFileSync("supabase/migrations/" + name, "utf8"));
  const source = process.env.VACHAN_QA_CONTENT_DIR;
  const fixture = source
    ? JSON.parse(readFileSync(source + "/events.json", "utf8"))
    : [
        {
          slug: "synthetic-completed",
          name: "Synthetic completed event",
          date: "2026-01-01T00:00:00+05:30",
          month: "January 2026",
          category: "Debate",
          description: "Synthetic test archive",
          skills: ["Debate"],
          venue: "Example",
          highlights: ["A test highlight"],
          photos: [[1, "Test image"]],
        },
      ];
  const fallbackImage = await sharp({
    create: { width: 30, height: 20, channels: 3, background: "#d4af37" },
  })
    .jpeg()
    .toBuffer();
  const readImage = (n) =>
    source
      ? readFileSync(source + "/public/image" + n + ".jpg")
      : fallbackImage;
  for (const [i, ev] of fixture.entries()) {
    const { slug, date, venue, poster, photos, ...content } = ev;
    await db.query(
      "insert into vachan.events(slug,content,status,event_date,venue,sort_order) values($1,$2,'completed',$3,$4,$5)",
      [
        slug,
        JSON.stringify({ ...content, color: "#d4af37" }),
        date,
        venue,
        -20 + i,
      ],
    );
    const {
      rows: [album],
    } = await db.query(
      "insert into vachan.content(kind,title,body,event_slug) values('album',$1,'Event archive',$2) returning id",
      [ev.name, slug],
    );
    if (poster)
      await db.query(
        "insert into vachan.media(event,caption,data) values($1,'Poster',$2)",
        [slug, readImage(poster)],
      );
    for (const [n, caption] of photos)
      await db.query(
        "insert into vachan.media(album,caption,data) values($1,$2,$3)",
        [album.id, caption, readImage(n)],
      );
  }
  await db.exec(
    "insert into vachan.reports(report_key,title,filename,data,ready) values('synthetic','QA PRIVATE REPORT','test.docx',decode('504b0304','hex'),true)",
  );
  await db.exec("set role service_role");
  backend = createServer(async (req, res) => {
    try {
      let s = "";
      for await (const chunk of req) s += chunk;
      const { op, payload } = JSON.parse(s);
      assert.equal(req.headers.apikey, "qa-isolated");
      const { rows } = await db.query(
        "select public.vachan_api($1,$2) result",
        [op, JSON.stringify(payload)],
      );
      res
        .writeHead(200, { "content-type": "application/json" })
        .end(JSON.stringify(rows[0].result));
    } catch {
      res.writeHead(500).end("{}");
    }
  });
  await new Promise((resolve, reject) => {
    backend.once("error", reject);
    backend.listen(0, "127.0.0.1", resolve);
  });
  const port = 3117,
    origin = "http://127.0.0.1:" + port,
    password = "qa-only-not-real",
    salt = "ab".repeat(16);
  website = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      env: {
        ...process.env,
        SUPABASE_URL: "http://127.0.0.1:" + backend.address().port,
        SUPABASE_SECRET_KEY: "qa-isolated",
        CORE_PASSWORD_HASH:
          salt + ":" + scryptSync(password, salt, 64).toString("hex"),
        CORE_MEMBERS: "QA member",
        APP_ORIGIN: origin,
      },
      stdio: "ignore",
    },
  );
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(origin)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await sleep(500);
  }
  assert(ready, "Production server not available");
  const publicRecords = (
    await db.query("select public.vachan_api('publicData','{}') result")
  ).rows[0].result;
  const paths = [
    "/",
    "/about",
    "/events",
    "/events?view=past",
    "/announcements",
    "/contact",
    "/core",
    "/core/dashboard",
    "/first-years",
    "/gallery",
    "/ideas",
    "/indradhanush",
    "/legacy",
    "/team",
    ...publicRecords.events.map((e) => "/events/" + e.slug),
  ];
  for (const p of paths) {
    const r = await fetch(origin + p);
    assert.equal(r.status, 200, p);
    const html = await r.text();
    assert.ok(
      !html.includes("QA PRIVATE REPORT"),
      "private report leaked on " + p,
    );
  }
  const archive = await (await fetch(origin + "/events?view=past")).text();
  const gallery = await (await fetch(origin + "/gallery")).text();
  for (const e of fixture) {
    assert.ok(
      archive.includes(e.name.replaceAll("&", "&amp;")) ||
        archive.includes(e.name),
    );
    assert.ok(
      gallery.includes(e.name.replaceAll("&", "&amp;")) ||
        gallery.includes(e.name),
    );
    const detail = await (await fetch(origin + "/events/" + e.slug)).text();
    assert.ok(detail.includes("Event completed"));
    assert.ok(!detail.includes("Register for this event"));
  }
  const imageIDs = [
    ...publicRecords.photos.map((p) => p.id),
    ...publicRecords.events.filter((e) => e.poster).map((e) => e.poster),
  ];
  for (const id of imageIDs) {
    const response = await fetch(origin + "/media/" + id);
    assert.equal(response.status, 200);
    assert.equal(
      (await sharp(Buffer.from(await response.arrayBuffer())).metadata())
        .format,
      "jpeg",
    );
  }
  const post = (action, body = {}, cookie) =>
    fetch(origin + "/api/" + action, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin,
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
    });
  assert.equal((await post("listReports")).status, 401);
  const login = await post("login", { member: "QA member", password });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const lr = await post("listReports", {}, cookie);
  assert.equal(lr.status, 200);
  const { reports } = await lr.json();
  assert.equal(reports.length, 1);
  assert.equal(
    (await post("reportDownload", { id: reports[0].id })).status,
    401,
  );
  const file = await post("reportDownload", { id: reports[0].id }, cookie);
  assert.equal(file.status, 200);
  assert.equal(file.headers.get("cache-control"), "no-store");
  assert.equal(
    Buffer.from((await file.json()).data, "base64").toString("hex"),
    "504b0304",
  );
  assert.equal((await post("logout", {}, cookie)).status, 200);
  assert.equal(
    (await post("reportDownload", { id: reports[0].id }, cookie)).status,
    401,
  );
  console.log(
    "Production HTTP smoke: " +
      paths.length +
      " pages, " +
      fixture.length +
      " completed events, " +
      imageIDs.length +
      " images, authentication and private report access passed.",
  );
} finally {
  website?.kill();
  if (backend) await new Promise((resolve) => backend.close(resolve));
  await db.close();
}
