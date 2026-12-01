# didil-skills

Plugin Claude Code `adil` : règles de dev (socle toujours chargé, skills par domaine, agents).

## Installer sur une machine

```
/plugin marketplace add didil91/didil-skills
/plugin install adil@didil-skills
```

Mise à jour : `/plugin marketplace update didil-skills`, puis `/plugin update adil@didil-skills` et `/reload-plugins`.

À chaque modification poussée, incrémenter `version` dans `.claude-plugin/plugin.json` : sans nouveau numéro, `/plugin update` garde l'ancienne copie.

## Partager avec un projet

Dans le `.claude/settings.json` commité du projet, pour que tout collaborateur se voie proposer le plugin et superpowers (dont dépend `workflow-sdd`) :

```json
{
  "extraKnownMarketplaces": {
    "didil-skills": { "source": { "source": "github", "repo": "Didil91/didil-skills" } },
    "superpowers-marketplace": { "source": { "source": "github", "repo": "obra/superpowers-marketplace" } }
  },
  "enabledPlugins": {
    "adil@didil-skills": true,
    "superpowers@superpowers-marketplace": true
  }
}
```

## Le process feature

1. `cadre 1234` (ticket Azure DevOps), `cadre <référence Vikunja / Notion>` ou `cadre : <demande en texte>` : l'agent `ticket-framer` (Sonnet) propose un niveau, des critères d'acceptation et les questions utiles.
2. Tu tranches ; le cadrage validé est le contrat.
3. Le niveau (léger, intermédiaire, complet, à découper) choisit le parcours de `workflow-sdd` : spec ou non, nombre de lots.

Cas d'évaluation et résultats : `evals/`.

## Avant de pousser

```
node --test "scripts/*.test.js"
node scripts/validate-plugin.js
```

Le validateur vérifie les en-têtes des skills et agents, les modèles et le format de version.

## Dérogations

Une règle du projet l'emporte sur le socle ; Claude signale l'écart.
