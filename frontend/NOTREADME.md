Main Menu pas log in :
- arcade mode, chat et multi pas cliquable et grisé
- logout n'est pas la

Main menu quand t'es log :
- degrisage
- logout apparait
- on remplace sign in et sign up par connected?

Du coup dans App.vue nouvel etat : accueil quand t'es log != accueil quand t'es pas log
=> c'est un true false au final

Se renseigner sur les **components** en .vue

Voir pour les API

Installer pinia pour gérer l'authentification (savoir si le sign-in a réussi, afficher le pseudo de l'utilisateur ailleurs dans l'app)...

- pour l'user pseudo voir le todo d'ethann
- installer pinia
- instaurer la verif de si ya un token ou pas (automatisation)


Fonctionne :
- sign up
- sign in
- logout

A faire :
- connecté :
	- user pseudo
	- chat
	- multi -> host
	- arcade mode
- non connecté :
	- multi -> join only
- osef de connecté ou non :
	- options
	- training
	- multiplayer


Circuler de menus en menus :
1- creer un store pour store où on est
2- une action oú on est ?
3- une string qui dit ou on est
4- exemple si on est dans option on appelle la fonction du store pinia et on ecrit qu'on est dans option
5- dans app.vue on dit si t'es dans options alors montre option
6- sinon montre le menu principal
7- et osef de si la personne est log ou non car c'est déjà géré ca normalement

un register place pour enregistrer l'endroit où on se trouve

un get place pour savoir où on se trouve
