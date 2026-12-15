// Les appels au backend pour l'espace candidat.
// Toutes les adresses commencent par /api : Vite les envoie au backend (voir vite.config.js).

// Connexion : le backend attend un formulaire (username + password), pas du JSON
export async function connexion(email, motDePasse) {
    const reponse = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username: email, password: motDePasse })
    })

    if (reponse.status === 401) {
        throw new Error('Email ou mot de passe incorrect.')
    }
    if (!reponse.ok) {
        throw new Error('Le serveur ne répond pas. Vérifiez que le backend est lancé.')
    }
}

// L'utilisateur connecté : { nom, prenom, email, groups } ou null si personne n'est connecté
export async function getUtilisateur() {
    try {
        const reponse = await fetch('/api/get-user-info/')
        if (!reponse.ok) {
            return null
        }
        return await reponse.json()
    } catch {
        return null
    }
}

// Déconnexion : le backend supprime la session
export async function deconnexion() {
    await fetch('/api/logout', { method: 'POST' })
}