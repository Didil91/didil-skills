---
name: sessions
description: Use when the user wants to see all their Claude Code sessions at once - which ones are waiting for an answer, which are running - or asks to open the sessions board ("tableau des sessions", "qui m'attend", "/adil:sessions"). Starts a local page on http://localhost:4747.
---

# Tableau des sessions

Page locale qui liste toutes les sessions Claude Code suivies par le plugin (fichiers de `~/.claude/didil-sessions/`, écrits par le hook `session-status`) : celles qui attendent une réponse en haut, puis celles en cours.

1. Vérifier si le serveur tourne : `curl -s -o /dev/null -w "%{http_code}" http://localhost:4747/sessions.json`. Réponse `200` : aller à l'étape 3.
2. Sinon, le lancer détaché pour qu'il survive à la session :
   `node -e "require('child_process').spawn(process.execPath, [process.argv[1]], { detached: true, stdio: 'ignore', windowsHide: true }).unref()" "${CLAUDE_PLUGIN_ROOT}/board/sessions-board.js"`
   puis revérifier l'étape 1. Toujours pas `200` : le dire, avec la sortie de `node "${CLAUDE_PLUGIN_ROOT}/board/sessions-board.js"` lancé au premier plan quelques secondes.
3. Ouvrir la page dans le navigateur (Windows : `cmd //c start http://localhost:4747`, macOS : `open http://localhost:4747`) et donner le lien.

Le titre de l'onglet affiche le nombre de sessions qui attendent : `(2) Sessions Claude`.
