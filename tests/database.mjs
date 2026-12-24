import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
try {
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(
    readFileSync("supabase/migrations/202612250001_vachan.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202612250002_core_dashboard.sql", "utf8"),
  );
  await db.exec("set role service_role");
  const run = async (op, p = {}) =>
    (
      await db.query("select public.vachan_api($1,$2) as result", [
        op,
        JSON.stringify(p),
      ])
    ).rows[0].result;
  const p = {
    slug: "jeopardy",
    name: "Example",
    email: "A@example.org",
    college: "Test",
    phone: "0000000000",
  };
  assert.equal((await run("register", p)).open, false);
  assert.equal(
    (
      await run("eventSettings", {
        slug: p.slug,
        accepting: true,
        deadline: new Date(Date.now() + 86400000).toISOString(),
        capacity: 2,
      })
    ).denied,
    true,
  );
  await run("login", { hash: "test", member: "Example" });
  assert.equal(
    (
      await run("eventSettings", {
        hash: "test",
        slug: p.slug,
        accepting: true,
        deadline: new Date(Date.now() + 86400000).toISOString(),
        capacity: 2,
      })
    ).updated,
    true,
  );
  assert.ok((await run("register", p)).id);
  assert.equal(
    (await run("register", { ...p, email: p.email.toLowerCase() })).id,
    null,
  );
  assert.ok((await run("register", { ...p, email: "b@example.org" })).id);
  assert.equal(
    (await run("register", { ...p, email: "c@example.org" })).open,
    false,
  );
  assert.equal(
    (
      await run("eventSettings", {
        hash: "test",
        slug: p.slug,
        accepting: true,
        deadline: new Date(Date.now() + 86400000).toISOString(),
        capacity: 1,
      })
    ).updated,
    false,
  );
  for (const author of [undefined, "Example"])
    await run("ideas", {
      hash: author || "anon",
      author,
      title: "Test",
      description: "Example",
      category: "Other ideas",
    });
  assert.equal((await run("track", { hash: "anon" })).status, "Submitted");
  assert.equal((await run("track", { hash: "wrong" })).status, null);
  assert.ok((await run("participants", p)).denied);
  assert.ok((await run("listIdeas", {})).denied);
  assert.equal(
    (await run("participants", { ...p, hash: "test" })).participants.length,
    2,
  );
  const ideas = (await run("listIdeas", { hash: "test" })).ideas;
  assert.equal(ideas.length, 2);
  assert.equal(
    ideas.some((i) => i.token_hash !== undefined),
    false,
  );
  assert.equal(
    (
      await run("review", {
        hash: "test",
        id: ideas.find((i) => i.author === null).id,
        status: "Approved",
      })
    ).updated,
    true,
  );
  assert.equal((await run("track", { hash: "anon" })).status, "Approved");
  await run("logout", { hash: "test" });
  assert.ok((await run("session", { hash: "test" })).denied);
  for (const allowed of [true, false])
    assert.equal(
      (await run("limit", { bucket: "test", max: 1 })).allowed,
      allowed,
    );
  await db.exec("reset role; set role anon");
  await assert.rejects(run("session"));
  await assert.rejects(db.query("select * from vachan.registrations"));
  await db.exec("reset role; set role authenticated");
  await assert.rejects(run("session"));
  await assert.rejects(db.query("select * from vachan.ideas"));
  console.log(
    "Database tests passed: capacity, deduplication, ideas, admin operations, sessions, rate limiting and private data isolation",
  );
} finally {
  await db.close();
}
