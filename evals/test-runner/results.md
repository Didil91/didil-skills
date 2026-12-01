# Résultats : test-runner

## 2026-12-01 — Haiku, 14 tests dont 1 en échec (sortie brute : 114 lignes)

| Cas | Lignes rendues | Échec rapporté (nom, fichier:ligne, attendu / obtenu) | Hypothèse sur la cause |
|---|---|---|---|
| Sans consignes | 8 | oui | **oui** (« écart de seuil ou d'arrondi ») |
| Avec l'agent | 4 | oui | non |

Haiku résume déjà bien. L'agent apporte : le modèle fixé à Haiku, un format constant, et l'interdiction d'interpréter (le diagnostic reste à la session qui a le contexte).

## 2026-12-01 — verdict (relecture finale)

| Cas | Avant | Après |
|---|---|---|
| Fichier de test sans `test(...)` (node le compte comme 1 test passé) | ❌ « 1 passé, 0 échoué » : ressemble à un succès | ✅ Verdict : AUCUN TEST |
| 14 tests dont 1 en échec | ✅ | ✅ Verdict : ÉCHEC, échec détaillé |
