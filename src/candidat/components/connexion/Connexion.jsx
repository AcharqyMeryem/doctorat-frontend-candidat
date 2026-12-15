import { useState } from 'react'
import './Connexion.css'
import { connexion, getUtilisateur } from '../../services/candidatService'

function Connexion(props) {

    // Les valeurs des champs du formulaire
    const [email, setEmail] = useState('')
    const [motDePasse, setMotDePasse] = useState('')

    // Le message d'erreur ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    async function seConnecter(e) {
        e.preventDefault() // empêche le rechargement de la page
        setErreur('')

        try {
            await connexion(email, motDePasse)
            const utilisateur = await getUtilisateur()
            props.onConnexion(utilisateur)
        } catch (err) {
            setErreur(err.message)
        }
    }

    return (
        <div className="connexion-page">
            <form className="connexion-carte" onSubmit={seConnecter}>

                <div className="connexion-logo">
                    <div className="logo-carre">
                        <img src="/assets/images/usmba-logo-mini.png" alt="USMBA" />
                    </div>
                    <div>
                        <h2>eDoctorat</h2>
                        <p>USMBA · Fès</p>
                    </div>
                </div>

                <h1>Connexion</h1>
                <p className="connexion-sous-titre">Accédez à votre espace avec votre email et votre mot de passe.</p>

                {erreur !== '' && <p className="connexion-erreur">{erreur}</p>}

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="motDePasse">Mot de passe</label>
                <input
                    id="motDePasse"
                    type="password"
                    value={motDePasse}
                    onChange={e => setMotDePasse(e.target.value)}
                    required
                />

                <button type="submit" className="connexion-btn">Se connecter</button>

                <p className="connexion-bas">
                    Pas encore de compte ?
                    <button type="button" className="connexion-lien" onClick={props.onInscription}>
                        Créer un compte candidat
                    </button>
                </p>

            </form>
        </div>
    )
}

export default Connexion