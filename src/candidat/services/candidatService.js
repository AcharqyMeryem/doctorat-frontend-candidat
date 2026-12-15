// Les appels au backend pour l'espace candidat.
// Toutes les adresses commencent par /api : Vite les envoie au backend (voir vite.config.js).

// Lit le message d'erreur envoyé par le backend (champ "message" du JSON)
async function lireErreur(reponse) {
    if (reponse.status === 401) {
        return 'Votre session a expiré. Reconnectez-vous.'
    }
    try {
        const erreur = await reponse.json()
        return erreur.message
    } catch {
        return 'Le serveur ne répond pas. Vérifiez que le backend est lancé.'
    }
}

// Inscription : création d'un compte candidat (adresse publique, sans connexion)
export async function inscription(nom, prenom, email, motDePasse) {
    const reponse = await fetch('/api/public/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: nom, prenom: prenom, email: email, password: motDePasse })
    })

    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
}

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

// ---------- Profil (étape 3) ----------

// La liste des pays : [{ id, nom }]
export async function getPays() {
    const reponse = await fetch('/api/public/pays')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Le profil du candidat connecté (CandidatDto)
export async function getProfil() {
    const reponse = await fetch('/api/candidat/profil')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Enregistrer le profil : le backend renvoie le profil enregistré
export async function enregistrerProfil(profil) {
    const reponse = await fetch('/api/candidat/profil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profil)
    })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// ---------- CV et photo (étape 4) ----------

// Envoyer un fichier : le backend attend un formulaire "multipart" avec le champ "fichier"
async function envoyerFichier(adresse, fichier) {
    const donnees = new FormData()
    donnees.append('fichier', fichier)

    // Pas de Content-Type ici : le navigateur le met lui-même pour un FormData
    const reponse = await fetch(adresse, {
        method: 'POST',
        body: donnees
    })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Envoyer le CV (PDF) : le backend renvoie le profil à jour
export async function envoyerCv(fichier) {
    return await envoyerFichier('/api/candidat/cv', fichier)
}

// Envoyer la photo (JPG ou PNG) : le backend renvoie le profil à jour
export async function envoyerPhoto(fichier) {
    return await envoyerFichier('/api/candidat/photo', fichier)
}

// ---------- Parcours : le bac (étape 5) ----------

// Le bac du candidat (BacDto)
export async function getBac() {
    const reponse = await fetch('/api/candidat/bac')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Enregistrer le bac : le backend renvoie le bac enregistré
export async function enregistrerBac(bac) {
    const reponse = await fetch('/api/candidat/bac', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bac)
    })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// ---------- Parcours : diplôme, licence, master (étape 6) ----------

// Les 3 niveaux du candidat : { diplome, licence, master } (null si pas encore rempli)
export async function getParcours() {
    const reponse = await fetch('/api/candidat/parcours')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Enregistrer un niveau ('diplome', 'licence' ou 'master') : le backend renvoie le diplôme enregistré
export async function enregistrerNiveau(niveau, diplome) {
    const reponse = await fetch('/api/candidat/parcours/' + niveau, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(diplome)
    })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// ---------- Relevés de notes (étape 7) ----------

// Envoyer le relevé de notes (PDF) d'un niveau : 'bac', 'diplome', 'licence' ou 'master'
// Le backend ne renvoie rien : pas de reponse.json() ici
export async function envoyerReleve(niveau, fichier) {
    const donnees = new FormData()
    donnees.append('fichier', fichier)

    const reponse = await fetch('/api/candidat/releve/' + niveau, {
        method: 'POST',
        body: donnees
    })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
}

// ---------- Recherche des sujets (étape 8) ----------

// Les listes des filtres
export async function getEtablissements() {
    const reponse = await fetch('/api/candidat/etablissements')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Les laboratoires d'un établissement (tous les laboratoires si etablissementId est vide)
export async function getLabos(etablissementId) {
    let adresse = '/api/candidat/labos'
    if (etablissementId !== '') {
        adresse = adresse + '?etablissementId=' + etablissementId
    }
    const reponse = await fetch(adresse)
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

export async function getProfesseurs() {
    const reponse = await fetch('/api/candidat/professeurs')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// La recherche : renvoie { sujets, page, totalPages, totalSujets }
// filtres = { motCle, etablissementId, laboId, profId } : on n'envoie que les filtres remplis
export async function rechercherSujets(filtres, page, taille) {
    const parametres = new URLSearchParams()
    for (const cle in filtres) {
        if (filtres[cle] !== '') {
            parametres.append(cle, filtres[cle])
        }
    }
    parametres.append('page', page)
    parametres.append('taille', taille)

    const reponse = await fetch('/api/candidat/sujets?' + parametres.toString())
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// ---------- Postuler et Mes choix (étape 10) ----------

// Les sujets choisis par le candidat : [{ id, sujet }]
export async function getPostulations() {
    const reponse = await fetch('/api/candidat/postulations')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Postuler à un sujet (le backend vérifie : bac rempli, 3 sujets au maximum, pas deux fois le même)
export async function postuler(sujetId) {
    const reponse = await fetch('/api/candidat/postuler/' + sujetId, { method: 'POST' })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
}

// Retirer un sujet de ses choix (id = l'id de la postulation, pas du sujet)
export async function annulerPostulation(id) {
    const reponse = await fetch('/api/candidat/postulations/' + id, { method: 'DELETE' })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
}

// ---------- Notifications (étape 11) ----------

// Les notifications du candidat : [{ id, type, sujetTitre, dateCommission, lieu, heure }]
// type = 'COMMISSION' (convocation à l'entretien) ou 'RESULTAT'
export async function getNotifications() {
    const reponse = await fetch('/api/candidat/notifications')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// ---------- Résultats et inscription (étape 12) ----------

// Les résultats du candidat : [{ id, sujet, decision }]
export async function getResultats() {
    const reponse = await fetch('/api/candidat/resultats')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    return await reponse.json()
}

// Choisir le sujet final (seulement pour un sujet en "Liste principale")
export async function sInscrire(sujetId) {
    const reponse = await fetch('/api/candidat/inscription/' + sujetId, { method: 'POST' })
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
}

// L'inscription du candidat : { id, sujet, dateDepot, valider, remarque }
// Le backend renvoie une réponse vide si le candidat n'est pas encore inscrit : on renvoie alors null
export async function getInscription() {
    const reponse = await fetch('/api/candidat/inscription')
    if (!reponse.ok) {
        throw new Error(await lireErreur(reponse))
    }
    const texte = await reponse.text()
    if (texte === '') {
        return null
    }
    return JSON.parse(texte)
}