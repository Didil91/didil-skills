const test = require("node:test");
const assert = require("node:assert");
const { applyHookEvent, summarizeMessage, describeNotification } = require("../hooks/session-status");

const context = { now: "2026-12-01T14:00:00.000Z", branch: "sdd/13839" };
const base = { session_id: "abc", cwd: "C:/Users/Adil/source/repos/Shope2" };

test("prompt submitted marks the session running", () => {
  const state = applyHookEvent({ ...base, hook_event_name: "UserPromptSubmit", prompt: "cadre 13839" }, null, context);
  assert.strictEqual(state.status, "running");
  assert.strictEqual(state.project, "Shope2");
  assert.strictEqual(state.branch, "sdd/13839");
  assert.strictEqual(state.updatedAt, context.now);
});

test("prompt submitted keeps the session title when given", () => {
  const state = applyHookEvent({ ...base, hook_event_name: "UserPromptSubmit", prompt: "go", session_title: "Cadrage 13839" }, null, context);
  assert.strictEqual(state.title, "Cadrage 13839");
});

test("stop marks the session waiting with a summary of the last message", () => {
  const previous = { sessionId: "abc", status: "running", title: "Cadrage 13839" };
  const state = applyHookEvent({ ...base, hook_event_name: "Stop", last_assistant_message: "J'ai corrigé la spec.\n\n**Le point à trancher :** on masque le raccourci ?" }, previous, context);
  assert.strictEqual(state.status, "waiting");
  assert.strictEqual(state.title, "Cadrage 13839");
  assert.strictEqual(state.lastMessage, "Le point à trancher : on masque le raccourci ?");
});

test("session end removes the session", () => {
  assert.strictEqual(applyHookEvent({ ...base, hook_event_name: "SessionEnd", reason: "other" }, { status: "waiting" }, context), null);
});

test("summary prefers the last question and is truncated", () => {
  assert.strictEqual(summarizeMessage("Fait.\nQuelle route ?\nDétail."), "Quelle route ?");
  const long = summarizeMessage("x".repeat(300));
  assert.ok(long.length <= 140);
  assert.ok(long.endsWith("…"));
});

test("idle notification names the project, branch and pending question", () => {
  const state = { project: "Shope2", branch: "sdd/13839", title: null, lastMessage: "On masque le raccourci ?" };
  const toast = describeNotification(state, { notification_type: "idle_prompt", message: "Claude is waiting for your input" });
  assert.strictEqual(toast.title, "Shope2 · sdd/13839");
  assert.strictEqual(toast.body, "Attend ta réponse : On masque le raccourci ?");
});

test("permission notification shows the permission message", () => {
  const toast = describeNotification({ project: "Shope2", branch: "main" }, { notification_type: "permission_prompt", message: "Claude needs your permission to use Bash" });
  assert.strictEqual(toast.body, "Demande une autorisation : Claude needs your permission to use Bash");
});

test("other notification types are ignored", () => {
  assert.strictEqual(describeNotification({ project: "Shope2" }, { notification_type: "auth_success" }), null);
});
