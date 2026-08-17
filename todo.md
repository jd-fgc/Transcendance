A faire:

- Check les states du character pour savoir qu'elle animation afficher 

function determineState(character, opponent) {
    si character ne bouge pas (left et right tous les deux false, ou les deux true) :
        retourne "idle"
    
    va-t-il vers l'adversaire ou s'en éloigne-t-il ?
    (compare la direction du mouvement avec character.facing)
    
    si même direction que facing → "walkForward"
    sinon → "walkBackward"
}
