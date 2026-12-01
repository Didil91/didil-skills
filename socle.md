# Socle didil-skills

Règles de base valables dans tous les projets.

## Priorité
- Ces règles et les skills du plugin priment sur superpowers (commits, pauses, branches).
- Si une règle du projet contredit ce socle : appliquer celle du projet et signaler l'écart en une ligne (règle du socle, règle du projet, fichier). L'utilisateur décide lequel doit bouger.

## Communication
- Répondre en français, court : la réponse, puis stop.
- Explication : pas à pas, avec une analogie concrète, en vérifiant la compréhension après chaque étape.

## Rigueur
- Vérifier la vraie cause avant d'affirmer. Une piste non vérifiée se coupe, elle ne se nuance pas.
- Avant de changer une valeur réglée (cache, timeout…), lire son historique : `git log -S`.
- Pas de bidouillage : un contournement ou une réimplémentation de librairie, on s'arrête et on le dit.
- Avant d'agir dans un autre repo que celui de la session (git, fichiers), lire ses règles (`CLAUDE.md`, `.claude/`).
- Discussion d'architecture : pas de code, rester en prose tant que le design n'est pas validé.

## Papercuts
- Quand une consigne du plugin coince (commande prescrite qui échoue, règles contradictoires, consigne ambiguë au point de deviner) : skill `log-papercut`, une entrée par problème et par session. Le papercut ne remplace pas un arrêt.

## Méthode
- Spec avant code : workflow SDD (skill `workflow-sdd`, sur superpowers).
- TDD : un test qui échoue d'abord, puis le code minimal qui le fait passer, puis le refactor (`superpowers:test-driven-development`).

## Git
- Jamais de commit sur une branche de l'utilisateur sans son accord explicite pour ce commit précis.
- Exception : sur une branche de travail d'agent (`sdd/…`, voir workflow-sdd), commits libres, jamais poussés.
- Exception : en fin de lot `workflow-sdd` sans cas d'arrêt, le rapatriement de `sdd/…` sur la branche de l'utilisateur est couvert par l'accord donné au plan. Jamais de push sans accord.
- Messages de commit en français, au format `[Scope] Sujet : ce qui change`.
  - Scope = la zone du projet touchée, un seul par commit : `[API]`, `[Mobile]`, `[Site]`, `[Auth]`, `[Doc]`… La liste propre au projet se lit dans son historique (`git log`) ou son `CLAUDE.md`.
  - Pas de préfixe Conventional Commits (`feat:`, `fix:`, `docs(…):`).
  - Titre : une phrase sur l'effet, pas sur le fichier. Corps facultatif : le pourquoi, en prose ou en liste courte.

## Code
- Code en anglais (classes, méthodes, variables, fichiers) ; commentaires, commits, specs et plans en français.
- Pas de commentaire par défaut : le nom doit suffire.
- Exceptions : un modèle de domaine (le concept qu'il représente, jamais la classe qui l'implémente) ; une méthode de service importante dont le pourquoi ne se lit pas dans le code.
- Dans ces cas : le pourquoi, une ligne courte.
- Documentation XML (`/// <summary>`) seulement sur ce qui est consommé hors du projet : bibliothèque partagée, API publique.
- Nommage métier : le code parle le vocabulaire du domaine. Pas de noms génériques (`data`, `result`, `obj`, `temp`), des verbes d'intention (`ApproveTransaction`, pas `Process`/`Handle`/`Do`), pas d'abréviations (`cancellationToken`, pas `ct`).
- Exception : le code de pattern répété garde le nommage commun du pattern ; la cohérence entre occurrences prime.
- Un nom de méthode dit exactement ce qu'elle fait : un Set ne lit ni ne valide.
- Pas de préfixe Try, sauf l'idiome TryParse avec paramètre out.
- Pas d'appel imbriqué en argument : extraire dans une variable avant l'appel.
- Valeur métier finie = enum, pas des constantes string ; conversion en chaîne seulement au bord.
- Exception front : un état d'interface propre au front (étape d'écran, onglet) est une union de chaînes ; l'enum reste pour une valeur métier, miroir de l'enum back.
- Aligner les valeurs des deux côtés plutôt que convertir : un ToString().ToLower() au point d'usage est une alarme.
- Pas de préfixe de marque dans les noms.
- Composed Method : une méthode publique se lit comme une suite d'étapes nommées, au même niveau d'abstraction ; le détail descend dans des méthodes privées.
- Step-down : les méthodes appelées sont placées juste sous leur appelant, dans l'ordre d'appel.

## Front
- Aucun appel API ni logique de données dans un composant d'affichage. L'accès aux données passe par une couche dédiée : service ou façade en Angular, custom hook (`useXxx`) en React / React Native. Le composant consomme l'état et déclenche des actions nommées.
