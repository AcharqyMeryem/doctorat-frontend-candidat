import { useState } from 'react'
import '../connexion/Connexion.css'
import { inscription, connexion, getUtilisateur } from '../../services/candidatService'

function Inscription(props) {

    // Les valeurs des champs du formulaire
    const [nom, setNom] = useState('')
    const [prenom, setPrenom] = useState('')
    const [email, setEmail] = useState('')
    const [motDePasse, setMotDePasse] = useState('')
    const [confirmation, setConfirmation] = useState('')

    // Le message d'erreur ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    async function creerCompte(e) {
        e.preventDefault() // empêche le rechargement de la page
        setErreur('')

        if (motDePasse !== confirmation) {
            setErreur('Les deux mots de passe ne sont pas identiques.')
            return
        }

        try {
            // 1. Créer le compte
            await inscription(nom, prenom, email, motDePasse)
            // 2. Se connecter directement avec le nouveau compte
            await connexion(email, motDePasse)
            const utilisateur = await getUtilisateur()
            props.onConnexion(utilisateur)
        } catch (err) {
            setErreur(err.message)
        }
    }

    return (
        <div className="connexion-page">
            <form className="connexion-carte" onSubmit={creerCompte}>

                <div className="connexion-logo">
                    <div className="logo-carre">
                        <img src="/assets/images/usmba-logo-mini.png" alt="USMBA" />
                    </div>
                    <div>
                        <h2>eDoctorat</h2>
                        <p>USMBA · Fès</p>
                    </div>
                </div>

                <h1>Créer un compte</h1>
                <p className="connexion-sous-titre">Créez votre compte candidat pour postuler aux sujets de thèse.</p>

                {erreur !== '' && <p className="connexion-erreur">{erreur}</p>}

                <label htmlFor="nom">Nom</label>
                <input id="nom" type="text" value={nom} onChange={e => setNom(e.target.value)} required />

                <label htmlFor="prenom">Prénom</label>
                <input id="prenom" type="text" value={prenom} onChange={e => setPrenom(e.target.value)} required />

                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />

                <label htmlFor="motDePasse">Mot de passe</label>
                <input id="motDePasse" type="password" value={motDePasse} onChange={e => setMotDePasse(e.target.value)} required />

                <label htmlFor="confirmation">Confirmer le mot de passe</label>
                <input id="confirmation" type="password" value={confirmation} onChange={e => setConfirmation(e.target.value)} required />

                <button type="submit" className="connexion-btn">Créer mon compte</button>

                <p className="connexion-bas">
                    Vous avez déjà un compte ?
                    <button type="button" className="connexion-lien" onClick={props.onRetour}>
                        Se connecter
                    </button>
                </p>

            </form>
        </div>
    )
}

export default Inscription