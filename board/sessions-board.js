// Tableau local des sessions Claude Code : lit ~/.claude/didil-sessions/ et sert une page qui se rafraîchit seule.
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const STATUS_DIRECTORY = path.join(os.homedir(), ".claude", "didil-sessions");
const PORT = Number(process.env.DIDIL_SESSIONS_PORT) || 4747;
const STALE_AFTER_MINUTES = 120;
const STATUS_ORDER = { waiting: 0, running: 1 };

function listSessions(directory, now) {
  if (!fs.existsSync(directory)) return [];
  const sessions = [];
  for (const fileName of fs.readdirSync(directory).filter((name) => name.endsWith(".json"))) {
    const session = readSession(path.join(directory, fileName));
    if (!session) continue;
    const minutesSinceUpdate = Math.round((now - Date.parse(session.updatedAt)) / 60000);
    sessions.push({ ...session, minutesSinceUpdate, stale: minutesSinceUpdate > STALE_AFTER_MINUTES });
  }
  return sessions.sort(compareSessions);
}

function compareSessions(left, right) {
  if (left.stale !== right.stale) return left.stale ? 1 : -1;
  const statusGap = (STATUS_ORDER[left.status] ?? 2) - (STATUS_ORDER[right.status] ?? 2);
  if (statusGap !== 0) return statusGap;
  if (left.status === "waiting") return right.minutesSinceUpdate - left.minutesSinceUpdate;
  return (left.project || "").localeCompare(right.project || "") || (left.cwd || "").localeCompare(right.cwd || "");
}

function readSession(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    // Fichier en cours d'écriture par un hook : il sera lu au rafraîchissement suivant.
    return null;
  }
}

module.exports = { listSessions };

if (require.main === module) startServer();

function startServer() {
  const page = fs.readFileSync(path.join(__dirname, "sessions-board.html"), "utf8");
  const server = http.createServer((request, response) => {
    if (request.url === "/sessions.json") {
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify(listSessions(STATUS_DIRECTORY, Date.now())));
      return;
    }
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(page);
  });
  server.listen(PORT, "127.0.0.1", () => console.log(`Tableau des sessions : http://localhost:${PORT}`));
}
