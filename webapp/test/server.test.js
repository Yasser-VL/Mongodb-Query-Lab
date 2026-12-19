// Route tests that run without MongoDB: the database is replaced by a small in-memory stub.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const { app, setDb } = require("../server");

// A stub that records how the driver was called and returns canned documents.
const calls = [];
function stubCursor(docs) {
  const cursor = {
    sort(arg) { calls.push(["sort", arg]); return cursor; },
    limit(arg) { calls.push(["limit", arg]); return cursor; },
    skip(arg) { calls.push(["skip", arg]); return cursor; },
    toArray: async () => docs,
  };
  return cursor;
}
const stubDb = {
  collection(name) {
    return {
      countDocuments: async () => 7,
      aggregate: () => ({ toArray: async () => [{ avg: 4.5, total: 120 }] }),
      find(filter, options) {
        calls.push(["find", name, filter, options]);
        return stubCursor([{ title: "Intro to MongoDB", price: 49 }]);
      },
    };
  },
};

let server;
let base;

before(async () => {
  setDb(stubDb);
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const post = (route, body) =>
  fetch(base + route, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => r.json());

test("pages render", async () => {
  for (const route of ["/terminal", "/mongodb-tutorial", "/project-documentation", "/data-generator", "/quiz"]) {
    const res = await fetch(base + route);
    assert.equal(res.status, 200, route);
    assert.match(res.headers.get("content-type"), /text\/html/);
  }
});

test("unknown routes get the 404 page", async () => {
  const res = await fetch(base + "/no-such-page");
  assert.equal(res.status, 404);
});

test("stats endpoint aggregates counts and metrics", async () => {
  const stats = await fetch(base + "/api/stats").then((r) => r.json());
  assert.equal(stats.courses, 7);
  assert.equal(stats.avgRating, 4.5);
  assert.equal(stats.totalRevenue, 120);
});

test("the terminal API is disabled by default", async () => {
  const res = await fetch(base + "/api/execute-command", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command: "echo should-not-run" }),
  });
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.match(body.error, /ENABLE_TERMINAL/);
});

test("the terminal cannot be enabled on a non-loopback address", () => {
  const result = spawnSync(process.execPath, [path.join(__dirname, "..", "server.js")], {
    env: { ...process.env, ENABLE_TERMINAL: "true", HOST: "0.0.0.0" },
    encoding: "utf8",
    timeout: 20000,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Refusing to start/);
});

test("raw query: find with projection, sort and limit is translated to driver calls", async () => {
  calls.length = 0;
  const body = await post("/api/execute-raw-query", {
    query: 'db.courses.find({ price: { $gt: 10 } }, { title: 1 }).sort({ price: -1 }).limit(5)',
  });
  assert.equal(body.success, true, JSON.stringify(body));
  assert.deepEqual(calls[0], ["find", "courses", { price: { $gt: 10 } }, { projection: { title: 1 } }]);
  assert.deepEqual(calls.filter((c) => c[0] === "sort")[0], ["sort", { price: -1 }]);
  assert.deepEqual(calls.filter((c) => c[0] === "limit")[0], ["limit", 5]);
});

test("raw query: find without limit gets a safety limit of 50", async () => {
  calls.length = 0;
  await post("/api/execute-raw-query", { query: "db.students.find({})" });
  assert.deepEqual(calls.filter((c) => c[0] === "limit")[0], ["limit", 50]);
});

test("raw query: only the known collections are accepted", async () => {
  const body = await post("/api/execute-raw-query", { query: "db.system.users.find({})" });
  assert.equal(body.success, false);
  const other = await post("/api/execute-raw-query", { query: "db.secrets.find({})" });
  assert.equal(other.success, false);
  assert.match(other.error, /Invalid collection/);
});

test("raw query: malformed input is rejected with an error, not a crash", async () => {
  assert.equal((await post("/api/execute-raw-query", {})).success, false);
  assert.equal((await post("/api/execute-raw-query", { query: "hello" })).success, false);
  const unbalanced = await post("/api/execute-raw-query", { query: "db.courses.find({ a: 1 " });
  assert.equal(unbalanced.success, false);
});

test("raw query: JavaScript in the arguments is parsed as data and never executed", async () => {
  delete globalThis.__pwned;
  const body = await post("/api/execute-raw-query", {
    query: "db.courses.find({ a: (globalThis.__pwned = true) })",
  });
  assert.equal(body.success, false);
  assert.equal(globalThis.__pwned, undefined);
});
