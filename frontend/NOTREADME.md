Interface user :
- puis liste d'amis connectés, et ajout d'autres amis.
- pour la recherche d'amis quand l'user entre un pseudo ca doit afficher les gens dont le pseudo ressemble

Audio :
- ajouter le son bizarre
- gérer l'augmentation des différents sons

Chat :
- pouvoir écrire et que ca affiche dedans
- puis pouvoir communiquer en même temps avec d'autres users

Settings :
- faire le menu de keybinding

Pause :
- le 'settings' pour retourner aux settings ramene au 'menu' ou 'pause', ensuite il faut recliquer sur settings
- si je suis dans le menu et que jappuie sur settings, dans que jai la souris dessus le bouton ne devient pas le bouton des credits, des que ma souris s'enleve il change

Sign in :
- forgot password


# TO DO :
## Système d'amis et chat :
- récupérer les infos et les avatars de tlm :
  - une route dédiée sur le backend renvoie un tableau d'objets. Chaque objet contient les infos requises
  - un store pinia qui fait, au chargement de la page, la requete fetch et conserve la liste complète. Les composants Vue n'ont plus qu'à boucler dessus ``v-for="friend in friendsStore.friends"``
- gérer l'état en ligne/hors ligne en temps réel :
  - soit de la meme manière qu'avant : refaire une requête fetch tous les X secondes
  - soit par websockets (mieux) : serveur émet des événements dès qu'un ami se connecte ou se déconnecte. Le store pinia écoute ces événements et met à jour le statut immédiatement.
- gérer les chats personnels avec un ami :
  - dans le store un composant parent du genre isChatOpen = ref(false) ou activeChatUser = ref(null)
  - au click sur un ami : déclencher une fonction openChat(friend) qui passe activeChatUser.value = friend (pour stocker l'ami selectionné)
  - affichage conditionnel (v-if) : dans le composant chat si activechatuser = si un ami est sélectionné, le composant s'affiche
- si on veut un système d'amis/chat comme sur discord, le store doit séparer :
- friend : la liste globale de tous les amis
- openConversations : un tableau contenant uniquement les identifiants (ou objets) des amis avec qui une discussion est actuellement ouverte dans le panneau latéral
- activeChatUserId : l'ID de la personne dont la discussion est actuellement visible au centre
- en gros on gère deux listes distinctes en mémoire : la liste d'amis = carnet d'adresses complet de l'user (nom, avatar, statut). Elle ne bouge pas quand on ferme un chat; puis la liste des discussions ouvertes = un petit fil d'attente qui ne contient que les personnes avec qui une discussion est actuellement engagée. Quand on clique sur la croix d'un ami dans le panneau latéral, on retire simplement cette personne de la liste des discussions ouvertes, du coup l'interface graphique réagit instantanément : la ligne disparait, et toutes les discussions situées en dessous remontent naturellement pour combler le vide. Si c'était la discussion active à l'écran, l'application bascule automatiquement l'affichage central sur la discussion qui se retrouve tout en haut du panneau. L'ami n'est pas supprimé : il existe toujours dans le carnet d'adresses global. Si on lui réécri ou s'il envoi un message, il réapparaît immédiatement tout en haut du panneau latéral.

## Responsivité
- voir si tout est responsive (si non voir comment faire) : que du css ? La responsivité se gère à 95% avec le CSS grâce aux Media Queries (``@media (max-width: 768px)``), à Flexbox et CSS Grid. Cependant avec .Vue, le JS y participe aussi parfois :
  - masquer certains composants sur mobile pour économiser des ressources (``v-if="!isMobile"``)
  - modif la structure de la navigation (ex: transformer une liste latérale en menu burger coulissant)
Ca peut être facile si on a utilisé des unités relatives, des conteneurs flexbox ou grid bien structurés, cela consistera seulement à ajouter quelques règles ``@media`` pour réordonner les éléments sur petit écran. Sinon ca peut etre difficile si on a utilisé beaucoup de tailles fixes en pixels, d'éléments en position absolue mal cadrés, il faudra parfois retravailler le CSS de certains composants de zéro.
  - flexbox (unidimensionnel - ligne ou colonne) : il est conçu pour aligner des éléments dans une seule direction à la fois. Usage idéale pour une barre de navigation, une rangée de boutons, une carte avec un avatar à gauche et du texte à droite.
  - CSS Grid (bidimensionnel - lignes et colonnes) : il permet d'organiser des éléments en tableau (grille) avec des lignes et des colonnes simultannées. Usage idéal : le squelette global d'une page (sidebar + header + zone centrale), une galerie d'images, un tableau de cartes.
  - La différence entre un site amateur et un site professionnel tient souvent à deux choses : l'alignement et l'espacement (le rythme visuel). Flexbox et Grid garantissent que tout est aligné au pixel près. Ils gèrent les espaces vides automatiquement (gap). Ils empêchent les éléments de chevaucher le texte ou de sortir de l'écran.

## BoostrapVueNext
- installer BootstrapVueNext et l'utiliser : pour les boutons par exemple on peut les rendre plus facilement inutilisables avec ``:disabled```, cela rend le bouton gris, réduis son opacité et bloque les clics de la souris.
- centrer les boutons parametres et avatar

## Problemes
- les erreurs de mdp etc sont pas précises DU TOUUUUUUUUT
- en ayant tout reset et delete tous les comptes, en créant un nouveau compte et en se connectant l'avatar c'etait le papillon alors que ca ne devrait pas
- si je viens de créer un compte c@sfr.fr et que direct apres je me connecte avec a@sfr.fr, c'est sur le compte de a que j'atteris MAIS avec le pseudo de C, je peux ajouter A en ami, etc. Je suis sur A mais avec l'interface de C. Ca affiche peut etre seulement le pseudo de C au lieu du A, mais du coup dans les demandes d'amis ca m'affiche que je peux ajouter A car j'enleve l'affichage de l'ami qui a le meme pseudo que moi

La liste d'amis est en place :
- tester la liste d'amis avec pleinnnnnn d'amis
- mettre la suppression d'amis quand on clique sur la poubelle
- mettre taille fixe peu importe la taille des pseudos, si pseudo trop grands '...' ? ou on ecrit en dessous

- l'ami s'affiche seulement dans un cas, je crois  seulement dans celui qui accepte la demande --> TEST : c demande b, b accepte, il a en ami c. Mais c n'a pas en ami b.

coder d'abord la suppression de l'ami pour que ce soit plus simple
