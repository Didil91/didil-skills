---
name: workflow-sdd
description: Use when doing spec-driven development with superpowers (brainstorming, writing-plans, subagent-driven-development, executing-plans, using-git-worktrees). Overrides superpowers on lots, commits, pauses, branches and review format.
---

# Workflow SDD

S'appuie sur superpowers (7.x). Ce skill prime sur superpowers pour les points ci-dessous ; tout le reste de superpowers s'applique tel quel.

## Spec et plan
- Emplacement par défaut de superpowers : `docs/superpowers/specs/`, `docs/superpowers/plans/`.
- Rédigés en français ; noms de classes, méthodes et fichiers en anglais.
- Titres de tâche du plan au format `### Task N : <titre en français>` : le script `task-brief` de superpowers ne reconnaît pas « Tâche N ».
- La spec et le plan ne sont pas commités d'office : ils suivent la règle des commits ci-dessous.

## Cadrage et niveaux
- Point d'entrée : « cadre … » (skill `ticket-framing`). Le niveau validé au cadrage choisit le parcours :

| | léger | intermédiaire | complet |
|---|---|---|---|
| Fichier de cadrage | non, critères validés dans le chat | oui | oui |
| Spec | non : plan court dans le chat | courte | complète |
| `spec-reviewer` | non | oui | oui |
| `change-impact` | non | si risque | oui |
| Lots | un seul | un seul | plusieurs |
| Branche `sdd/…`, `silent-failure-hunter` | oui | oui | oui |
| Relecture des commits par l'utilisateur | si cas d'arrêt | si cas d'arrêt | si cas d'arrêt |
| Tableau Critère / Test | oui | oui | oui |

- À découper : une sous-feature à la fois, chacune cadrée avec son propre niveau.
- Avant le plan (intermédiaire et complet) : lancer l'agent `spec-reviewer` en lui donnant le chemin de la spec **et** celui du fichier de cadrage. Verdict « à corriger » : corriger la spec, relancer, puis seulement écrire le plan. Pas de verdict « prête pour le plan » (cadrage introuvable, agent en échec, ou encore « à corriger » après deux tours) : ne pas écrire le plan, le signaler à l'utilisateur.
- La spec part du cadrage validé : brainstorming le tient pour acquis (niveau, critères, questions tranchées) et ne pose des questions que sur ce qu'il laisse ouvert. La spec cite le fichier de cadrage en tête.
- Un trou découvert en cours de route fait monter d'un niveau ; l'utilisateur peut changer de niveau à tout moment. Signal concret : une correction de spec, un constat de `spec-reviewer` ou de `change-impact` étend le changement hors du périmètre du cadrage (autre module, contrôle d'accès, API, données) → s'arrêter et proposer le niveau supérieur avant de continuer, avec ce qu'il ajoute (`change-impact`, lots).

## Analyse d'impact
- Changement transverse ou à risque (migration, authentification, API publique, mise en production) : skill `change-impact` avant d'écrire le plan.

## Lots
- Le plan regroupe les tâches en lots. Un lot compile, ses tests passent, et il se relit d'un bloc.
- Petits lots par défaut : 1 à 3 tâches. Le découpage est validé par l'utilisateur avec le plan.
- Avec un cadrage ou des critères validés dans le chat (niveau léger), le plan affecte chaque critère (CA) à un lot ; un critère ne reste jamais sans lot.
- Le plan recommande un mode d'exécution (sous-agents ou natif) ; l'utilisateur choisit à chaque plan.

## Branches
- L'utilisateur travaille sur une seule branche. Pas de worktree, sauf demande.
- Chaque lot s'exécute sur une branche de travail `sdd/<plan>` créée depuis la branche de l'utilisateur. Les commits y sont libres et jamais poussés.
- Ces commits sont déjà les commits finaux : propres, un sujet par commit, message en français. Une migration est toujours un commit à part : modèle, configuration éventuelle, fichiers de migration.

## Exécution
- Les tâches d'un lot s'enchaînent sans pause ni question. En fin de lot, arrêt seulement dans les cas d'arrêt listés ci-dessous ; sinon le lot est rapatrié sans attendre.
- Arrêt immédiat, même en cours de lot, si le plan a un gros trou ou si la solution impose un changement d'architecture non prévu : exposer le problème et les options, attendre la décision.
- Chaque décision prise seul est notée dans le journal (`Ruling:`) ; elle sera remontée en revue.
- Exécution native : la suite complète de tests (fin de tâche, fin de lot) passe par l'agent `test-runner` (Haiku), qui ne renvoie qu'un résumé. Les étapes rouge / vert du TDD restent lancées directement : l'échec exact doit être lu.

## Fin de lot
1. Lancer l'agent `test-runner` sur la suite complète, à chaque lot, dernier compris (jamais `npm test` ou `dotnet test` en direct pour la suite complète) : un verdict autre que OK arrête la fin de lot, on corrige avant toute relecture. Exception : des échecs déjà présents sur le commit de départ du lot, prouvés en relançant ces tests sur ce commit, ne bloquent pas ; la relecture les liste avec la preuve. Puis l'agent `silent-failure-hunter` sur le diff du lot ; ses constats entrent dans la relecture. Lot transverse ou à risque : vérification « après l'implémentation » de `change-impact`.
2. Décider s'il faut s'arrêter. **Cas d'arrêt** (au moins un) :
   - un `Ruling:` qui touche le produit (comportement ou texte visible, valeur métier, règle de jeu ou de gestion), et pas seulement le code ;
   - un écart avec le cadrage, un critère `sans test`, ou un critère proposé `non testable` (c'est l'utilisateur qui l'accepte) ;
   - une migration de base de données ;
   - un changement de contrat d'une API ou d'un format consommé par des clients déjà déployés ;
   - un constat Critical ou Important de relecture ou de `silent-failure-hunter` resté ouvert ;
   - un lot transverse ou à risque au sens de `change-impact`.
3. **Pas de cas d'arrêt** : rapatrier sans attendre (`git merge --ff-only sdd/<plan>`), puis un message court, cinq lignes au plus : ce qui est livré, verdict des tests, critères couverts, décisions techniques prises seul (`Ruling:`), papercuts. Préciser que c'est local et non poussé. L'accord donné au plan vaut pour ce rapatriement.
4. **Cas d'arrêt** : un seul message de relecture, qui commence par le ou les cas d'arrêt rencontrés, puis structuré par tâche : ce qui a été fait, impacts, choix pris sans l'utilisateur, choix qui lui restent. L'utilisateur creuse une tâche s'il le souhaite.
   - Avec un cadrage ou des critères validés dans le chat, un tableau Critère / Test / Statut (`couvert`, `sans test`, `non testable : <raison>`) pour les critères affectés à ce lot ; le dernier lot reprend tous les critères. Un critère `sans test` bloque le rapatriement.
   - Tous les commits du lot, chacun avec un tableau Fichier / Changement / Pourquoi tiré de `git show` et son message. L'utilisateur valide en une fois ou raye ce qui ne va pas.
   - Après accord, rapatrier les commits tels quels (`git merge --ff-only sdd/<plan>`, ou `git cherry-pick` des commits validés). Pas de squash : l'historique relu est celui qui est livré.
5. Dans les deux cas, une ligne Papercuts : chaque friction du lot avec une consigne du plugin (règle absente ou ambiguë, règles contradictoires, commande prescrite en échec) est notée avec `log-papercut` avant le message, puis listée ; sinon « Papercuts : aucun ».
6. Pousser, merger vers une branche partagée ou déployer demande toujours l'accord explicite de l'utilisateur, même sans cas d'arrêt.
7. Supprimer `sdd/<plan>` ; le lot suivant repart de la branche de l'utilisateur à jour.

## Écarts relevés en revue
Pour chaque écart, proposer où le corriger à la source : la spec, ou une règle dans le skill concerné du plugin.
