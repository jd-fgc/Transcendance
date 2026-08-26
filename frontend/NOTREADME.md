Interface user :
- quand on clique, petit engrenage pour les paramètres du style changer mdp, mail, et pseudo
- puis liste d'amis connectés, et ajout d'autres amis.
- pour la recherche d'amis quand l'user entre un pseudo ca doit afficher les gens dont le pseudo ressemble

Audio :
- ajouter le son bizarre
- gerer l'augmentation des differents sons

Chat :
- pouvoir ecrire et que ca affiche dedans
- puis pouvoir communiquer en meme temps avec d'autres users

Arcade Mode :
- que ca lance le jeu contre IA en appuyant sur play

Multiplayer :
- online vs local
- faire un menu pour host
- faire un menu pour join -> pouvoir se créer un pseudo juste le temps du serv ? ou pseudo aleatoire ?

Training :
- que ca lance le training quand on appuie sur play

Options :
- faire le menu de keybinding
- faire les crédits



PROBLEME :
- peu importe qui se connecte ca met le dernier pseudo, ca met pas le pseudo de l'user, ca garde le dernier pseudo créé


pour lancer les jeux :
- on met en etat 'Game' si quelqu'un appuie sur n'importe quel mode de jeu
- on a un seul fichier Game qui recoit quel type de game il doit lancer
- genre si l'etat c'est Game on doit avoir l'info en + de ce qu'est le game pour appeler le bon

==== ou alors on a 'GameTraining' et dans tous les cas ca appelle la page Game et on recupere le nom 'GameTraining' pour refaire des if dans la page Game et savoir quel main lancer
