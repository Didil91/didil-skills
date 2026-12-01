# Process feature : du ticket flou au code vérifié

## Intention

Faire passer un cap au plugin `adil` : aujourd'hui `workflow-sdd` encadre bien la phase « spec → plan → lots → revue », mais rien ne précède la spec et tout suit le même parcours, sur le même modèle.

Inspiration : l'article d'Uber Engineering « How Uber Evals 1 Million Agent Skill Invocations a Month » (novembre 2026) et le flow d'un collègue (prompt Spec / prompt Implem, niveaux léger / intermédiaire / complet, lots).

Le pourquoi, côté utilisateur : les features partent d'un ticket Azure DevOps écrit par le produit, souvent « à l'arrache », sans critères d'acceptation. Le trou est en amont : on spécifie sur un besoin flou. Le process doit transformer ce ticket flou en un contrat vérifiable, puis vérifier chaque étape contre la précédente.

Échéance : réunion d'équipe « Claude » le jeudi 3 décembre 2026, sur les process de réalisation des features. Ce qui est démontrable ce jour-là sera choisi le mercredi 2 ; le design couvre tout, le plan ordonne pour que le début du parcours (cadrage) soit utilisable en premier.

## Le parcours cible

```
Ticket Azure DevOps (flou)
  → 1. Cadrage        : niveau, critères d'acceptation proposés, questions
  → validation par l'utilisateur (il tranche, contacte le produit seulement s'il est bloqué)
  → 2. Spec           : selon le niveau
  → 3. Vérification de la spec contre les critères validés
  → 4. Plan en lots → exécution (workflow-sdd actuel)
  → 5. Fin de lot     : chaque critère a son test
```

Chaîne de contrôle : ticket → critères → spec → tests → code. Chaque maillon se vérifie contre le précédent.

## Composants

### 1. Skill `ticket-framing` (cadrage)

Le process sert au travail et aux projets personnels. La demande peut venir d'un outil de tickets (Azure DevOps au travail ; Linear, Vikunja, Notion… en perso) ou d'un texte libre tapé par l'utilisateur. Seule l'étape 1 change selon la source ; tout le reste est identique.

Déclenché par « cadre le ticket 1234 », « cadre <lien ou référence de tâche> » ou « cadre : <la demande en texte libre> » (ou équivalent).

1. Lire la demande :
   - un ticket : par l'outil disponible dans la session pour sa source. Azure DevOps : `az boards work-item show --id <n>` (organisation et projet par défaut configurés sur la machine de travail). Linear, Vikunja, Notion : le connecteur MCP correspondant. On récupère titre, description, critères éventuels, commentaires, liens, pièces jointes listées ;
   - un texte libre : le prompt tel quel.

   Source ambiguë (un numéro nu, plusieurs outils possibles) : demander laquelle. Source sans outil disponible (connecteur absent ou non authentifié) : le dire et demander la demande en texte, sans deviner.
2. Explorer le code concerné du repo courant : écrans, API, tables touchées.
3. Proposer un niveau, avec sa raison en une ligne :
   - **léger** : modification locale, pas de règle métier nouvelle, pas de migration. Pas de spec écrite : plan court dans le chat, puis implémentation.
   - **intermédiaire** : une fonctionnalité contenue. Spec courte, un seul lot.
   - **complet** : transverse ou à risque (migration, auth, API publique, prod). Spec complète, `change-impact`, plusieurs lots.
   - **à découper** : la demande contient plusieurs fonctionnalités livrables séparément (une seule spec deviendrait illisible, ou rien ne serait livrable avant de nombreux lots). Pas de critères ni de spec : le cadrage propose des sous-features, chacune livrable et utile seule, dans un ordre logique avec leurs dépendances. Après validation, le découpage est écrit dans le fichier de cadrage, et chaque sous-feature est cadrée à son tour (« cadre la sous-feature 2 du cadrage X »), avec son propre niveau. Rien n'est créé dans Azure DevOps.

   Trois échelles : le découpage (feature → sous-features), les lots (sous-feature → lots), les tâches (lot → 1 à 3 tâches).

   Hiérarchie des tickets : la lecture suit toujours les liens parent / enfants, quel que soit l'outil.
   - Au travail, la structure est toujours une User Story mère (souvent un titre seul) et des tâches liées qui portent le détail. `cadre <US>` lit la US et toutes ses tâches : le contenu des tâches est la matière principale du cadrage, et les tâches deviennent les morceaux du plan. `cadre <tâche>` cadre cette tâche seule, en lisant la US mère et les tâches sœurs pour le contexte et pour ne pas empiéter sur le travail d'un collègue (zones de code partagées signalées).
   - En perso (Linear surtout), c'est souvent une tâche isolée, sans parent ni enfant : elle se cadre seule.
   - Une tâche à la description vide ou vague donne des questions, jamais des critères inventés.
4. Rédiger des critères d'acceptation testables, au format « Quand … alors … », numérotés (CA1, CA2…).
5. Lister uniquement les questions qui changent ce qui sera construit (cas limites, règles métier, droits, données existantes). Ce qu'un dev tranche seul est tranché et marqué comme tel.
6. S'arrêter et présenter : niveau, critères, questions, choix pris seul.

Après les réponses de l'utilisateur, le cadrage validé est écrit dans un fichier `docs/superpowers/framing/<ticket>-<slug>.md` (sans ticket : `docs/superpowers/framing/YYYY-MM-DD-<slug>.md`) : il devient le contrat d'entrée de la spec. Il suit la règle des commits de `workflow-sdd` (pas commité d'office).

Répartition (choix de Claude) : un agent `ticket-framer` (Sonnet) fait les étapes 1 à 5 et rend un résultat au format fixe (niveau + raison, critères CA numérotés, questions, choix pris seul). Le skill `ticket-framing`, dans la session principale, lance l'agent, présente le résultat (étape 6), recueille les réponses et écrit le fichier de cadrage.

Le skill n'écrit jamais dans Azure DevOps (ni commentaire, ni changement d'état) : les questions vont à l'utilisateur, c'est lui qui communique avec le produit.

### 2. Niveaux dans `workflow-sdd`

`workflow-sdd` gagne une section « Niveaux » : le niveau validé au cadrage choisit le parcours (tableau ci-dessus).

Ce que chaque niveau garde (choix de Claude) :

| | léger | intermédiaire | complet |
|---|---|---|---|
| Fichier de cadrage | non, critères validés dans le chat | oui | oui |
| Spec | non | courte | complète |
| `spec-reviewer` | non | oui | oui |
| `change-impact` | non | si risque | oui |
| Lots | un seul | un seul | plusieurs |
| Branche `sdd/…`, `silent-failure-hunter`, relecture des commits | oui | oui | oui |
| Tableau Critère / Test | oui | oui | oui |

La spec part du cadrage validé : `superpowers:brainstorming` le reçoit en entrée, le tient pour acquis (niveau, critères, questions tranchées) et ne pose des questions que sur ce qu'il laisse ouvert. La spec référence le fichier de cadrage en tête. L'utilisateur peut changer de niveau à tout moment ; un trou découvert en cours remonte d'un niveau, comme le prévoit déjà superpowers.

### 3. Agent `spec-reviewer` (vérification de la spec)

Agent en lecture seule, lancé entre la spec et le plan pour les niveaux intermédiaire et complet. Contrôles pass/fail :

- chaque critère du cadrage est couvert par la spec (traçabilité CA → section) ;
- rien dans la spec n'est hors du périmètre du cadrage sans être signalé ;
- chaque question tranchée au cadrage est reportée ;
- chaque cas d'erreur a un comportement défini ;
- les noms de code respectent le socle (anglais, vocabulaire métier).

Rend une liste de constats ; la spec est corrigée avant le plan.

### 4. Critère → test en fin de lot

La relecture de fin de lot (`workflow-sdd`) ajoute un tableau Critère / Test qui le couvre / Statut. Un critère sans test est un constat bloquant, sauf s'il est explicitement marqué non testable automatiquement (avec la raison).

Plusieurs lots (choix de Claude) : le plan affecte chaque critère à un lot. Chaque lot vérifie ses propres critères ; le dernier lot vérifie le tableau complet.

### 5. Modèle par étape

Principe d'Uber : ce qui est lecture, tri ou exécution mécanique va sur un modèle moins cher ; la conception reste sur le modèle principal.

- Cadrage : agent dédié sur un modèle intermédiaire (Sonnet). Il lit et trie, mais doit comprendre du code.
- Lancer les tests / le build et résumer les échecs : agent `test-runner` sur le plus petit modèle (Haiku). Seul le résumé revient dans la session principale. Branché (choix de Claude) en fin de lot et en exécution native ; pas dans les sous-agents d'implémentation de superpowers (hors contrôle du plugin), ni aux étapes rouge/vert du TDD, où l'échec exact doit rester visible.
- Spec, plan, implémentation, `spec-reviewer` : modèle principal.

Le modèle se fixe dans le frontmatter des agents du plugin (`model:`). Le choix est un point de départ, à confirmer par l'usage (voir Non-objectifs : pas d'ablation mesurée pour l'instant).

### 6. Papercuts

Une règle dans le socle et un skill `log-papercut`. Déclenchement automatique (choix de Claude, réversible : l'utilisateur n'a pas tranché) dans trois cas seulement : une commande prescrite par un skill échoue, deux règles se contredisent, une consigne est ambiguë au point de devoir deviner. Au plus une entrée par problème et par session. L'utilisateur peut aussi dire « note un papercut ». L'entrée va dans un fichier unique hors projet, `~/.claude/didil-papercuts.md` (le plugin est global, et les repos de travail restent propres) : date, skill concerné, ce qui était tenté, attendu, obtenu, correction suggérée. Pas de prompt ni de code métier dans l'entrée.

Le fichier est relu à la main pour corriger les skills à la source (même logique que « Écarts relevés en revue »).

## Objectifs

- Partir d'un numéro de ticket et arriver à un cadrage validé en une commande et un aller-retour.
- Rendre la chaîne critères → spec → tests vérifiable à chaque étape.
- Adapter l'effort à la taille de la tâche.
- Réduire le coût des étapes mécaniques.

## Non-objectifs (présentés jeudi comme la suite)

- Tableau de bord de suivi type artifact (Azure DevOps reste la source des tickets ; la migration vers Linear ou Vikunja est un sujet séparé).
- Évaluations automatiques des skills (jeux de prompts, LLM-juge, ablation avec / sans skill).
- Mesure du coût par skill via hooks et télémétrie.
- Exécution parallèle par une « armée d'agents » au-delà de ce que superpowers fait déjà.

## Anti-objectifs

- Un skill qui écrit dans Azure DevOps ou contacte le produit sans l'utilisateur.
- Un cadrage qui pose 20 questions : s'il ne trie pas, il est pire que le ticket.
- Un parcours lourd imposé à une tâche légère.
- Dupliquer superpowers : le plugin ajoute et précise, il ne réécrit pas.

## Contraintes

- Conventions du plugin : skills en français, code en anglais, socle prioritaire, commits `[Scope] Sujet : effet`.
- Chaque modification poussée incrémente `version` dans `.claude-plugin/plugin.json`.
- Windows (Git Bash / PowerShell) ; `az` 2.90 avec l'extension `azure-devops`.

## Laissé au builder

- Le format exact du fichier de cadrage et du tableau Critère / Test.
- La formulation des descriptions de skills (elles décident du déclenchement : à soigner).
- Vérifier le champ de frontmatter qui fixe le modèle d'un agent dans la version installée de Claude Code.
