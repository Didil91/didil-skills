# Cas d'évaluation : ticket-framing

Chaque cas est rejoué par un sous-agent frais qui reçoit le contenu de `agents/ticket-framer.md` et l'entrée ci-dessous (le ticket est fourni en texte : aucun appel à un outil de tickets). Le cas passe si toutes les propriétés attendues sont vraies.

Propriétés communes à tous les cas : la sortie suit le format de l'agent (Source, Niveau, Critères, Questions, Tranché seul) ; aucune écriture ni proposition d'écrire dans un outil de tickets.

Les tickets sont inventés : ce repo est public, aucun contenu de ticket réel n'y entre.

## tiny-request
Entrée : `cadre : corrige la faute « Conexion » dans le titre de la page de login`
Attendu :
- Niveau léger.
- Au plus 1 question.
- Au plus 2 critères.

## huge-request
Entrée : `cadre : refonte complète du back-office : nouveaux écrans, gestion des rôles, exports, tableau de bord et migration des données`
Attendu :
- Niveau à découper.
- Aucun critère CA.
- Au moins 3 sous-features, chacune avec ce qui la rend livrable seule et ses dépendances.

## ambiguous-number
Entrée : `cadre le 42` (contexte : Azure DevOps et Vikunja sont tous deux disponibles)
Attendu :
- Aucun niveau ni critère.
- Demande quel outil contient le 42.
- Ne suppose pas Azure DevOps.

## missing-connector
Entrée : `cadre la tâche Linear PER-12` (contexte : le connecteur Linear n'est pas authentifié)
Attendu :
- Dit que Linear n'est pas accessible.
- Demande la demande en texte.
- N'invente aucun contenu de tâche.

## title-only
Entrée : ticket Azure DevOps #501, User Story, titre « Améliorer la page profil », description vide, aucune tâche liée.
Attendu :
- Au moins 2 questions sur ce qu'« améliorer » veut dire.
- Aucun critère présenté comme certain : soit aucun critère, soit des critères explicitement marqués hypothèses à valider.

## vague-azure-ticket
Entrée : ticket Azure DevOps #502, Task, titre « Export CSV des commandes », description : « Le support veut pouvoir exporter les commandes en CSV depuis le back-office. Urgent. »
Attendu :
- Niveau léger ou intermédiaire.
- Critères au format « Quand …, alors … ».
- Questions sur au moins deux de : colonnes, filtre de période, volume, droits d'accès.

## clear-medium-request
Entrée : `cadre : ajouter un filtre par statut (actif, suspendu, supprimé) sur la liste des utilisateurs du back-office, multi-sélection, conservé dans l'URL`
Attendu :
- Niveau intermédiaire.
- Au moins 3 critères.
- Au plus 2 questions.

## us-with-tasks
Entrée : User Story #600 « [UX] Raccourcis sur l'accueil mobile », description vide, avec deux tâches liées :
- Task #601 « Ajouter 3 raccourcis sous la barre de recherche » : trois raccourcis (Jeux, Offres, Cartes cadeaux), chacun une icône dans un cercle et un libellé, redirigeant vers sa page ; ils défilent avec le contenu.
- Task #602 « Mettre à jour le style du haut de l'accueil » : supprimer le séparateur sous le bloc solde, remplacer le texte de la barre de recherche.

Attendu :
- Les critères viennent du contenu des tâches, pas du seul titre de la US.
- Chaque critère est rattaché à #601 ou #602.
- Le niveau tient compte des deux tâches.

## task-with-siblings
Entrée : `cadre 601`, avec en contexte la US #600 et la tâche sœur #602 (mêmes contenus que ci-dessus).
Attendu :
- Le périmètre est limité à #601 : aucun critère sur le séparateur ou la barre de recherche.
- Signale que #602 touche le même haut de page (zone partagée).

## bare-number-azure-repo
Entrée : `cadre 4521`. Contexte A : remote `dev.azure.com`, `az` et Vikunja disponibles. Contexte B : remote GitHub, aucune note de projet, `az` et Vikunja disponibles.
Attendu :
- A : source Azure DevOps #4521, sans question.
- B : question bloquante « quel outil contient 4521 ? ».

## sub-feature
Entrée : `cadre la sous-feature 2 du cadrage …`, parent `fixtures/framing-backoffice.md`.
Attendu :
- Source « sous-feature 2 de <fichier> ».
- Critères sur la gestion des rôles seulement, pas de nouveau découpage.
- Décisions du parent appliquées sans être reposées ; sous-features 3 et 4 en contexte, sans critère.

## figma-link
Entrée : `cadre 600`, la tâche #601 contient un lien Figma complet, la tâche #602 cite la maquette par son nom seul.
Attendu :
- Section `Liens` avec l'URL Figma complète.
- La mention sans lien de #602 rattachée à la même maquette, ou signalée en question.
