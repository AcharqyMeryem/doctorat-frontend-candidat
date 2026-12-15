import { useState, useEffect } from 'react'
import './Resultats.css'
import { getResultats, getInscription, sInscrire } from '../../services/candidatService'

// Doit être exactement la valeur de "decision" écrite par la commission dans le backend
const LISTE_PRINCIPALE = 'Liste principale'

// Les documents de constitution du dossier (repris du frontend Angular : notifications.component.html)
const DOCUMENTS = [
    { texte: 'Pièces à fournir', adresse: 'https://edoctorat.usmba.ac.ma/static/piecesfournir.pdf' },
    { texte: "Déclaration sur l'honneur à légaliser", adresse: 'https://edoctorat.usmba.ac.ma/static/iltizam.pdf' },
    { texte: 'Reçu', adresse: 'https://edoctorat.usmba.ac.ma/static/recu.pdf' },
    { texte: 'Demande de bourse', adresse: 'https://edoctorat.usmba.ac.ma/static/demandebourse.pdf' },
    { texte: 'Charte de thèse', adresse: 'https://edoctorat.usmba.ac.ma/static/charte.pdf' }
]

// La couleur du badge selon la décision
function classeDecision(decision) {
    if (decision === LISTE_PRINCIPALE) {
        return 'badge badge-vert'
    }
    if (decision && decision.toLowerCase().includes('attente')) {
        return 'badge badge-jaune'
    }
    return 'badge badge-rouge'
}

// "2026-12-13" devient "13/12/2026"
function formatDate(date) {
    if (!date) {
        return '-'
    }
    return date.split('-').reverse().join('/')
}

function Resultats() {

    // Les résultats (null = pas encore chargés) et l'inscription (null = pas encore inscrit)
    const [resultats, setResultats] = useState(null)
    const [inscription, setInscription] = useState(null)

    // Les messages vert et rouge ('' = pas de message)
    const [message, setMessage] = useState('')
    const [erreur, setErreur] = useState('')

    // Recharge les résultats et l'inscription
    async function charger() {
        try {
            const r = await getResultats()
            const i = await getInscription()
            setResultats(r)
            setInscription(i)
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Au chargement de la page
    useEffect(() => {
        charger()
    }, [])

    // Un clic sur "Choisir ce sujet" : ce choix est définitif, on demande confirmation
    async function choisir(resultat) {
        const ok = window.confirm(
            'Confirmer votre inscription dans « ' + resultat.sujet.titre + ' » ?\nVous ne pourrez plus choisir un autre sujet.'
        )
        if (!ok) {
            return
        }
        setMessage('')
        setErreur('')
        try {
            await sInscrire(resultat.sujet.id)
            await charger() // les autres sujets disparaissent de la liste
            setMessage('Votre choix est enregistré. Constituez maintenant votre dossier.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    return (
        <div>
            <div className="entete">
                <div>
                    <h1>Résultats et inscription</h1>
                    <p>Admis(e) en liste principale dans plusieurs sujets ? Choisissez-en un seul : les autres disparaîtront.</p>
                </div>
            </div>

            {message !== '' && <p className="message-succes">{message}</p>}
            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            {resultats === null && erreur === '' && <p>Chargement...</p>}

            {/* ----- L'inscription, une fois le sujet choisi ----- */}
            {inscription !== null && (
                <div className="carte">
                    <div className="inscription-haut">
                        <h2>Mon inscription</h2>
                        {inscription.valider === true
                            ? <span className="badge badge-vert">Inscription validée</span>
                            : <span className="badge badge-jaune">En attente de validation</span>}
                    </div>

                    <span className="tableau-titre">{inscription.sujet.titre}</span>
                    <span className="tableau-sous">
                        {inscription.sujet.formationDoctorale} · choisi le {formatDate(inscription.dateDepot)}
                    </span>

                    {inscription.remarque && (
                        <p className="inscription-remarque">Remarque de la scolarité : {inscription.remarque}</p>
                    )}

                    <p className="documents-titre">Constitution du dossier</p>
                    <div className="documents">
                        {DOCUMENTS.map(document => (
                            <a key={document.adresse} href={document.adresse} target="_blank" rel="noreferrer">
                                {document.texte}
                                <small>PDF</small>
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* ----- Le tableau des résultats ----- */}
            {resultats !== null && (
                <div className="tableau-carte">
                    {resultats.length === 0 && (
                        <p className="tableau-vide">Aucun résultat publié pour le moment.</p>
                    )}

                    {resultats.length > 0 && (
                        <table className="tableau">
                            <thead>
                            <tr>
                                <th>Sujet</th>
                                <th>Formation doctorale</th>
                                <th>Décision</th>
                                <th className="colonne-action">Action</th>
                            </tr>
                            </thead>
                            <tbody>
                            {resultats.map(resultat => (
                                <tr key={resultat.id}>
                                    <td>
                                        <span className="tableau-titre">{resultat.sujet.titre}</span>
                                        <span className="tableau-sous">
                                                Pr. {resultat.sujet.professeur.prenom} {resultat.sujet.professeur.nom}
                                            </span>
                                    </td>
                                    <td>{resultat.sujet.formationDoctorale}</td>
                                    <td><span className={classeDecision(resultat.decision)}>{resultat.decision}</span></td>
                                    <td className="colonne-action">
                                        {inscription !== null && <span className="tableau-sous">Sujet choisi</span>}

                                        {inscription === null && resultat.decision === LISTE_PRINCIPALE && (
                                            <button className="btn-principal" onClick={() => choisir(resultat)}>
                                                Choisir ce sujet
                                            </button>
                                        )}

                                        {inscription === null && resultat.decision !== LISTE_PRINCIPALE && (
                                            <span className="tableau-sous">-</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    )
}

export default Resultats