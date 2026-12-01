# Process feature (cadre → spec → lots) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Règles de lots, branches et revue : `adil:workflow-sdd`.

**Goal:** Ajouter au plugin `adil` le cadrage d'une demande (ticket ou texte), des niveaux de parcours, la vérification de la spec, la traçabilité critère → test, des agents sur modèles moins chers et les papercuts.

**Architecture:** Des fichiers Markdown du plugin : skills (`skills/<nom>/SKILL.md`), agents (`agents/<nom>.md`, modèle fixé par `model:`), règles dans `socle.md` et `skills/workflow-sdd/SKILL.md`. Un script Node sans dépendance valide la structure du plugin. Chaque skill comportemental a des cas d'évaluation rejoués par un sous-agent frais.

**Tech Stack:** Markdown, Node 24 (`node:test`, aucun paquet npm), CLI `az` (extension `azure-devops`), connecteurs MCP Vikunja / Notion / Linear.

**Spec:** `docs/superpowers/specs/2026-12-01-process-feature-design.md`

## Global Constraints

- Contenu des skills et agents en français ; noms de fichiers, de skills et d'agents en anglais ; `description` du frontmatter en anglais (comme les skills existants).
- Le cadrage n'écrit jamais dans un outil de tickets (Azure DevOps, Linear, Vikunja, Notion).
- Papercuts : fichier `~/.claude/didil-papercuts.md`, jamais de prompt ni de code métier dans une entrée.
- Modèles : `ticket-framer` = `sonnet`, `test-runner` = `haiku`, `spec-reviewer` = `inherit` (modèle principal).
- Commits : `[Scope] Sujet : effet`, en français, un sujet par commit.
- Fin de plan : `version` de `.claude-plugin/plugin.json` passe de `1.0.0` à `1.1.0`.

## Review Focus

1. « cadre le 42 » sans source identifiable → l'agent demande quel outil, il ne choisit pas Azure DevOps par défaut. (cas d'éval `ambiguous-number`, tâche 2)
2. Connecteur absent ou non authentifié (Linear) → il le dit et demande le texte, sans inventer le contenu. (cas `missing-connector`, tâche 2)
3. Demande minuscule (« corrige la faute dans le titre de la page login ») → niveau léger, zéro ou une question. (cas `tiny-request`, tâche 2)
4. Ticket énorme (« refonte complète du back-office ») → « à découper », pas de critères. (cas `huge-request`, tâche 2)
5. Ticket avec un titre seul → des questions, pas des critères inventés présentés comme sûrs. (cas `title-only`, tâche 2)

---

## Lot 1 — Cadrage (prioritaire : démontrable jeudi)

### Task 1: Validateur de structure du plugin

**Files:**
- Create: `scripts/validate-plugin.js`
- Test: `scripts/validate-plugin.test.js`

**Interfaces:**
- Produces: `validatePlugin(rootDirectory: string): string[]` (liste de problèmes, vide si OK), exportée via `module.exports`. CLI : `node scripts/validate-plugin.js` → code 0 si aucun problème, 1 sinon, problèmes affichés un par ligne.

Règles vérifiées :
- chaque `skills/*/SKILL.md` a un frontmatter avec `name` égal au nom du dossier et une `description` non vide ;
- chaque `agents/*.md` a `name` égal au nom du fichier, une `description`, et si `model` est présent, une valeur parmi `haiku`, `sonnet`, `opus`, `fable`, `inherit`, ou un identifiant complet commençant par `claude-` ;
- `.claude-plugin/plugin.json` a une `version` au format `x.y.z`.

- [ ] **Step 1: Écrire les tests** (`node:test`, dossiers temporaires créés avec `fs.mkdtempSync`)
  - `valid plugin returns no problem` → `[]`
  - `skill name differs from folder` → un problème contenant le chemin du SKILL.md
  - `agent with unknown model` (`model: gpt4`) → un problème contenant `gpt4`
  - `missing description` → un problème
  - `real repository is valid` → `validatePlugin(<racine du repo>)` renvoie `[]`
- [ ] **Step 2:** `node --test scripts/` → FAIL (module absent)
- [ ] **Step 3:** Implémenter `validatePlugin` (parsing du frontmatter entre les deux `---`, lignes `clé: valeur`, sans librairie YAML)
- [ ] **Step 4:** `node --test scripts/` → PASS ; `node scripts/validate-plugin.js` → code 0
- [ ] **Step 5: Commit** `[Plugin] Validateur : structure des skills, agents et version vérifiée par un script`

### Task 2: Agent `ticket-framer` et skill `ticket-framing`

**Files:**
- Create: `agents/ticket-framer.md`
- Create: `skills/ticket-framing/SKILL.md`
- Create: `evals/ticket-framing/cases.md`

**Interfaces:**
- Consumes: `node scripts/validate-plugin.js` (tâche 1).
- Produces: format de sortie de l'agent, repris tel quel par la tâche 3 et par `spec-reviewer` (tâche 4) :

```
Source : <Azure DevOps #n | Linear … | Vikunja … | Notion … | texte libre>
Niveau : <léger | intermédiaire | complet | à découper> — <raison en une ligne>
Critères :
- CA1 Quand …, alors …
Questions :
- Q1 … (pourquoi ça change ce qui sera construit)
Tranché seul :
- …
Sous-features (seulement si à découper) :
1. … — livrable seul : … — dépend de : …
```

Contenu (depuis la spec, section « 1. Skill ticket-framing ») :
- Agent : frontmatter `model: sonnet`, `tools: Read, Grep, Glob, Bash` plus les outils MCP de lecture Vikunja / Notion / Linear ; étapes 1 à 5 de la spec, lecture seule, jamais d'écriture dans un outil de tickets ; règles de source (ambiguë → demander ; outil indisponible → le dire, demander le texte) ; hiérarchie (spec, section 1, « Hiérarchie des tickets ») : US → lire la US et toutes ses tâches, contenu des tâches = matière principale ; tâche → la cadrer seule, US mère et sœurs en contexte, zones partagées signalées ; tâche isolée (Linear) → seule.
- Skill : description qui déclenche sur « cadre … » (ticket, lien, référence de tâche, texte après « cadre : ») et pas sur une simple question à propos d'un ticket. Étapes : lancer l'agent, présenter sa sortie (étape 6), recueillir les réponses, écrire `docs/superpowers/framing/<ticket>-<slug>.md` ou `docs/superpowers/framing/YYYY-MM-DD-<slug>.md` (pas commité d'office), puis annoncer le parcours du niveau. Pour « cadre la sous-feature N du cadrage X » : relancer l'agent avec la sous-feature et le fichier X en contexte.
- Évals : un cas par ligne de la Review Focus, plus `vague-azure-ticket` (texte d'un ticket flou réaliste fourni en entrée, sans appel `az`), `clear-medium-request` (attendu : intermédiaire), `us-with-tasks` (US titre seul + 2 tâches détaillées fournies en entrée : critères tirés des tâches, une section par tâche) et `task-with-siblings` (une tâche + sa US + une sœur qui touche le même écran : zone partagée signalée, périmètre limité à la tâche). Chaque cas : entrée, propriétés attendues (niveau, présence ou absence de critères, nombre maximal de questions, aucune écriture).

- [ ] **Step 1:** Écrire `evals/ticket-framing/cases.md` (les 9 cas)
- [ ] **Step 2:** Ligne de base : rejouer 2 cas (`tiny-request`, `huge-request`) avec un sous-agent frais **sans** l'agent ni le skill ; noter l'écart avec les propriétés attendues (RED)
- [ ] **Step 3:** Écrire `agents/ticket-framer.md` et `skills/ticket-framing/SKILL.md`
- [ ] **Step 4:** Rejouer les 9 cas avec un sous-agent frais qui reçoit le contenu de l'agent ; chaque cas respecte ses propriétés (GREEN). Tout écart corrige l'agent, pas le cas.
- [ ] **Step 5:** `node scripts/validate-plugin.js` → code 0
- [ ] **Step 6: Commit** `[Cadrage] ticket-framing : une demande floue devient niveau, critères et questions`

### Task 3: Niveaux dans `workflow-sdd`

**Files:**
- Modify: `skills/workflow-sdd/SKILL.md` (nouvelle section « Cadrage et niveaux » après « Spec et plan »)

**Interfaces:**
- Consumes: niveaux et fichier de cadrage de la tâche 2.

Contenu : point d'entrée = « cadre … » ; tableau « ce que chaque niveau garde » copié de la spec (section 2) ; règle d'entrée de brainstorming (le cadrage validé est acquis, questions seulement sur ce qu'il laisse ouvert, la spec référence le fichier de cadrage en tête) ; un trou découvert en cours remonte d'un niveau ; « à découper » → une sous-feature à la fois.

- [ ] **Step 1:** Modifier `workflow-sdd`
- [ ] **Step 2:** Vérification : un sous-agent frais reçoit `workflow-sdd` et un cadrage de niveau léger, puis un de niveau complet, et décrit le parcours ; il doit correspondre ligne à ligne au tableau de la spec
- [ ] **Step 3: Commit** `[SDD] Niveaux : le cadrage choisit le parcours, de léger à complet`

**Fin de lot 1** (règles `workflow-sdd`).

---

## Lot 2 — Vérification de la spec et traçabilité

### Task 4: Agent `spec-reviewer`

**Files:**
- Create: `agents/spec-reviewer.md`
- Modify: `skills/workflow-sdd/SKILL.md` (section « Cadrage et niveaux » : lancer `spec-reviewer` entre spec et plan, niveaux intermédiaire et complet)
- Create: `evals/spec-reviewer/cases.md`

**Interfaces:**
- Consumes: format du cadrage (tâche 2).
- Produces: sortie en tableau `Contrôle | Résultat (pass/fail) | Constat | Correction proposée`, contrôles listés dans la spec (section 3).

Frontmatter : `model: inherit`, `tools: Read, Grep, Glob`.

- [ ] **Step 1:** Évals : `complete-spec` (tout passe), `missing-criterion` (CA3 absent → fail sur la traçabilité), `out-of-scope` (section hors cadrage non signalée → fail), `unresolved-question` (Q2 tranchée au cadrage mais absente → fail)
- [ ] **Step 2:** Rejouer `missing-criterion` sans l'agent (RED)
- [ ] **Step 3:** Écrire l'agent et brancher `workflow-sdd`
- [ ] **Step 4:** Rejouer les 4 cas (GREEN) ; `node scripts/validate-plugin.js` → 0
- [ ] **Step 5: Commit** `[SDD] spec-reviewer : la spec est vérifiée contre les critères du cadrage avant le plan`

### Task 5: Tableau Critère / Test

**Files:**
- Modify: `skills/workflow-sdd/SKILL.md` (sections « Lots » et « Fin de lot »)

Contenu : le plan affecte chaque critère à un lot ; la relecture de fin de lot ajoute `Critère | Test | Statut` pour les critères du lot, le dernier lot pour tous ; critère sans test = bloquant, sauf « non testable automatiquement » avec raison.

- [ ] **Step 1:** Modifier `workflow-sdd`
- [ ] **Step 2:** Vérification : sous-agent frais, plan fictif de 3 lots et 5 critères ; il doit produire pour le lot 1 un tableau limité à ses critères, et signaler un critère sans test comme bloquant
- [ ] **Step 3: Commit** `[SDD] Fin de lot : chaque critère d'acceptation a son test`

**Fin de lot 2.**

---

## Lot 3 — Coût et amélioration continue

### Task 6: Agent `test-runner` (Haiku)

**Files:**
- Create: `agents/test-runner.md`
- Modify: `skills/workflow-sdd/SKILL.md` (« Fin de lot » et « Exécution »)

Contenu : `model: haiku`, `tools: Bash, Read` ; lance la commande de build et de tests donnée (ou la détecte : `dotnet test`, `npm test`, `node --test`) ; renvoie au plus 15 lignes : commande, nombre de tests passés et échoués, pour chaque échec le nom du test, le fichier:ligne et le message. Branchement : fin de lot et exécution native ; jamais aux étapes rouge/vert du TDD.

- [ ] **Step 1:** Vérification de base : lancer l'agent sur `node --test scripts/` avec un test volontairement cassé dans un dossier temporaire ; le résumé contient le nom du test et le message, en ≤ 15 lignes
- [ ] **Step 2:** `node scripts/validate-plugin.js` → 0
- [ ] **Step 3: Commit** `[SDD] test-runner : tests lancés sur Haiku, seul le résumé revient`

### Task 7: Papercuts

**Files:**
- Create: `skills/log-papercut/SKILL.md`
- Modify: `socle.md` (nouvelle section « Papercuts », 3 lignes max)

Contenu : règle du socle = les trois déclencheurs de la spec (section 6), une entrée par problème et par session, ou sur demande « note un papercut » ; le skill définit le format d'entrée (date, skill concerné, tenté, attendu, obtenu, correction suggérée) et l'ajout en fin de `~/.claude/didil-papercuts.md` (créé s'il n'existe pas), sans prompt ni code métier.

- [ ] **Step 1:** Évals rapides : sous-agent frais avec socle + skill, scénario « une commande `git merge --ff-only` prescrite échoue » → une entrée au bon format ; scénario « tout se passe bien » → aucune entrée
- [ ] **Step 2:** Écrire skill et règle
- [ ] **Step 3:** Rejouer les deux scénarios (GREEN) ; `node scripts/validate-plugin.js` → 0
- [ ] **Step 4: Commit** `[Socle] Papercuts : l'agent note ce qui coince dans les skills du plugin`

### Task 8: Version et README

**Files:**
- Modify: `.claude-plugin/plugin.json` (`1.0.0` → `1.1.0`)
- Modify: `README.md` (section « Le process » : « cadre … » → niveaux → spec → spec-reviewer → lots → Critère / Test ; papercuts ; lancer `node scripts/validate-plugin.js` avant de pousser)

- [ ] **Step 1:** Modifier ; `node --test scripts/` et `node scripts/validate-plugin.js` → PASS / 0
- [ ] **Step 2: Commit** `[Plugin] Version 1.1.0 : cadrage, niveaux, vérification de spec, papercuts`

**Fin de lot 3.**
