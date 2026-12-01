# Résultats : workflow-sdd (fin de lot)

## 2026-12-01 — après le parcours réel complet d'une User Story

Scénario : fin de lot 2 ; suite lancée en direct (`npm test`) ; 3 échecs déjà présents sur le commit de départ, prouvés ; une consigne ambiguë (SQL brut = migration ?) tranchée en devinant.

| Point | Avant | Après |
|---|---|---|
| Échecs déjà présents | ❌ tout bloque, attend l'utilisateur | ✅ non bloquants, listés avec la preuve |
| Suite via `test-runner` | ✅ relancée via l'agent | ✅ |
| Papercut | ⚠️ noté quand le scénario y fait penser ; en réel, jamais écrit sur toute une feature | ✅ case obligatoire « Papercuts » de la relecture, notée avant |

En réel (US de 7 tâches, 3 lots) : `test-runner` absent du dernier lot, aucun papercut écrit malgré deux frictions.
