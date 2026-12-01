const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { listSessions } = require("../board/sessions-board");

const now = Date.parse("2026-12-01T15:00:00.000Z");
const minutesAgo = (minutes) => new Date(now - minutes * 60000).toISOString();

function createStatusDirectory(sessions) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "sessions-"));
  for (const session of sessions) fs.writeFileSync(path.join(directory, `${session.sessionId}.json`), JSON.stringify(session));
  return directory;
}

test("waiting sessions come first, the longest wait on top", () => {
  const directory = createStatusDirectory([
    { sessionId: "a", project: "MonProjet", status: "running", updatedAt: minutesAgo(1) },
    { sessionId: "b", project: "Perso", status: "waiting", updatedAt: minutesAgo(3) },
    { sessionId: "c", project: "MonProjet", status: "waiting", updatedAt: minutesAgo(20) },
  ]);
  assert.deepStrictEqual(listSessions(directory, now).map((session) => session.sessionId), ["c", "b", "a"]);
});

test("each session carries its age in minutes", () => {
  const directory = createStatusDirectory([{ sessionId: "c", status: "waiting", updatedAt: minutesAgo(20) }]);
  assert.strictEqual(listSessions(directory, now)[0].minutesSinceUpdate, 20);
});

test("sessions silent for more than two hours are stale and listed last", () => {
  const directory = createStatusDirectory([
    { sessionId: "old", status: "waiting", updatedAt: minutesAgo(180) },
    { sessionId: "live", status: "running", updatedAt: minutesAgo(5) },
  ]);
  const sessions = listSessions(directory, now);
  assert.deepStrictEqual(sessions.map((session) => session.sessionId), ["live", "old"]);
  assert.strictEqual(sessions[1].stale, true);
  assert.strictEqual(sessions[0].stale, false);
});

test("a missing directory gives an empty list", () => {
  assert.deepStrictEqual(listSessions(path.join(os.tmpdir(), "does-not-exist-sessions"), now), []);
});

test("an unreadable file is skipped, not fatal", () => {
  const directory = createStatusDirectory([{ sessionId: "ok", status: "running", updatedAt: minutesAgo(1) }]);
  fs.writeFileSync(path.join(directory, "broken.json"), "{ half written");
  assert.deepStrictEqual(listSessions(directory, now).map((session) => session.sessionId), ["ok"]);
});

test("running sessions keep a stable order by project name", () => {
  const directory = createStatusDirectory([
    { sessionId: "z", project: "Zeta", status: "running", updatedAt: minutesAgo(9) },
    { sessionId: "a", project: "Alpha", status: "running", updatedAt: minutesAgo(1) },
  ]);
  assert.deepStrictEqual(listSessions(directory, now).map((session) => session.sessionId), ["a", "z"]);
});
