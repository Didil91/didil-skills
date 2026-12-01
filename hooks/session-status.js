// État de chaque session Claude Code (un fichier par session) et notification quand une session attend l'utilisateur.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawn } = require("child_process");

const SUMMARY_MAX_LENGTH = 140;
const STATUS_DIRECTORY = path.join(os.homedir(), ".claude", "didil-sessions");
const NOTIFIED_TYPES = { idle_prompt: "Attend ta réponse", permission_prompt: "Demande une autorisation" };

function applyHookEvent(hookInput, previousState, context) {
  if (hookInput.hook_event_name === "SessionEnd") return null;
  const state = {
    sessionId: hookInput.session_id,
    project: path.basename(hookInput.cwd || ""),
    cwd: hookInput.cwd,
    branch: context.branch,
    title: hookInput.session_title || previousState?.title || null,
    status: previousState?.status || "running",
    lastMessage: previousState?.lastMessage || null,
    updatedAt: context.now,
  };
  if (hookInput.hook_event_name === "UserPromptSubmit") state.status = "running";
  if (hookInput.hook_event_name === "Stop") {
    state.status = "waiting";
    state.lastMessage = summarizeMessage(hookInput.last_assistant_message || "");
  }
  return state;
}

function summarizeMessage(text) {
  const lines = text
    .replace(/[*`#>_]/g, "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const questions = lines.filter((line) => line.endsWith("?"));
  const chosen = questions.length > 0 ? questions[questions.length - 1] : lines[0] || "";
  if (chosen.length <= SUMMARY_MAX_LENGTH) return chosen;
  return chosen.slice(0, SUMMARY_MAX_LENGTH - 1) + "…";
}

function describeNotification(state, hookInput) {
  const label = NOTIFIED_TYPES[hookInput.notification_type];
  if (!label) return null;
  const detail = hookInput.notification_type === "idle_prompt" ? state?.lastMessage || hookInput.message : hookInput.message;
  const location = [state?.project, state?.title || state?.branch].filter(Boolean).join(" · ");
  return { title: location || "Claude Code", body: `${label} : ${detail}` };
}

module.exports = { applyHookEvent, summarizeMessage, describeNotification };

if (require.main === module) {
  let rawInput = "";
  process.stdin.on("data", (chunk) => (rawInput += chunk));
  process.stdin.on("end", () => handleHookInput(JSON.parse(rawInput)));
}

function handleHookInput(hookInput) {
  const statusFile = path.join(STATUS_DIRECTORY, `${hookInput.session_id}.json`);
  const previousState = readState(statusFile);
  if (hookInput.hook_event_name === "Notification") {
    const toast = describeNotification(previousState, hookInput);
    if (toast) showToast(toast);
    return;
  }
  const context = { now: new Date().toISOString(), branch: readBranch(hookInput.cwd) };
  const state = applyHookEvent(hookInput, previousState, context);
  writeState(statusFile, state);
}

function readState(statusFile) {
  if (!fs.existsSync(statusFile)) return null;
  return JSON.parse(fs.readFileSync(statusFile, "utf8"));
}

function writeState(statusFile, state) {
  if (state === null) {
    fs.rmSync(statusFile, { force: true });
    return;
  }
  fs.mkdirSync(STATUS_DIRECTORY, { recursive: true });
  fs.writeFileSync(statusFile, JSON.stringify(state, null, 2));
}

function readBranch(cwd) {
  try {
    return execFileSync("git", ["-C", cwd, "branch", "--show-current"], { encoding: "utf8", timeout: 1500 }).trim() || null;
  } catch {
    // Pas un dépôt git, ou git absent : la session reste identifiée par son projet.
    return null;
  }
}

function showToast(toast) {
  if (process.platform === "win32") return showWindowsToast(toast);
  if (process.platform === "darwin") return showMacNotification(toast);
}

function showWindowsToast(toast) {
  const escapeXml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const toastXml = `<toast><visual><binding template="ToastGeneric"><text>${escapeXml(toast.title)}</text><text>${escapeXml(toast.body)}</text></binding></visual></toast>`;
  const script = [
    "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] > $null",
    "[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom, ContentType = WindowsRuntime] > $null",
    "$document = New-Object Windows.Data.Xml.Dom.XmlDocument",
    `$document.LoadXml('${toastXml.replace(/'/g, "''")}')`,
    "$notifier = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe')",
    "$notifier.Show([Windows.UI.Notifications.ToastNotification]::new($document))",
  ].join("; ");
  const encodedScript = Buffer.from(script, "utf16le").toString("base64");
  spawn("powershell.exe", ["-NoProfile", "-EncodedCommand", encodedScript], { detached: true, stdio: "ignore", windowsHide: true }).unref();
}

function showMacNotification(toast) {
  const quote = (text) => JSON.stringify(text);
  spawn("osascript", ["-e", `display notification ${quote(toast.body)} with title ${quote(toast.title)}`], { detached: true, stdio: "ignore" }).unref();
}
