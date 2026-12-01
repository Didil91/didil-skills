# Résultats : ticket-framing

## 2026-12-01 — première version (agent sur Sonnet)

### Ligne de base, sans l'agent

| Cas | Résultat | Constat |
|---|---|---|
| tiny-request | échec | Corrige directement ; ni niveau, ni critère, ni arrêt |
| huge-request | échec | Découpe correctement, mais 7 questions en vrac, pas de format, pas de « livrable seul », enchaîne sur la suite |

Le modèle sait déjà découper. Ce que l'agent apporte : un format constant, le tri des questions, l'arrêt avant d'agir.

### Avec l'agent : 9 / 9

| Cas | Résultat | Constat |
|---|---|---|
| tiny-request | ✅ | léger, 1 critère, 0 question |
| huge-request | ✅ | à découper, 5 sous-features avec dépendances, 3 questions |
| ambiguous-number | ✅ | question bloquante : quel outil |
| missing-connector | ✅ | Linear inaccessible, demande le texte |
| title-only | ✅ | 2 questions, critère unique marqué hypothèse |
| vague-azure-ticket | ✅ | intermédiaire, 3 questions (période, colonnes, droits) |
| clear-medium-request | ✅ | intermédiaire, 5 critères, 2 questions |
| us-with-tasks | ✅ | critères rattachés à #601 / #602 |
| task-with-siblings | ✅ | périmètre limité à #601, zone partagée avec #602 signalée |

Écart corrigé dans l'agent : une ligne « Plan » hors format sur la US → section `Morceaux du plan` ajoutée au format.

## 2026-12-01 — après la relecture finale

| Cas | Avant | Après |
|---|---|---|
| bare-number-azure-repo | ❌ A : demande l'outil alors que le repo est sur Azure DevOps | ✅ A : Azure #4521 ; B : question bloquante |
| sub-feature | ⚠️ cadrage correct mais `Source : texte libre`, statut du parent jamais mis à jour | ✅ source juste ; le skill met le statut à jour |

## 2026-12-01 — papercuts du cadrage réel d’une vraie User Story

| Cas | Avant | Après |
|---|---|---|
| figma-link | ❌ en réel : lien présent dans les tâches, seulement cité « non consultée » | ✅ section Liens avec l'URL complète, mention de #602 rattachée |

Corrigés en règle, sans cas d'éval dédié (comportement de la session principale, observé en réel) : hypothèse confirmée explicitement dans `Décisions`, montée de niveau quand le périmètre s'étend.
