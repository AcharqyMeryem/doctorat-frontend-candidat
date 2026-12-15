import { useState, useEffect } from 'react'
import { getPostulations, annulerPostulation } from '../../services/candidatService'

// Le nombre maximum de sujets qu'un candidat peut choisir
const MAX_SUJETS = 3

function MesChoix(props) {

    // Les sujets choisis : [{ id, sujet }] (null = pas encore chargés)
    const [choix, setChoix] = useState(null)

    // Les messages vert et rouge ('' = pas de message)
    const [message, setMessage] = useState('')
    const [erreur, setErreur] = useState('')

    // Recharge la liste des sujets choisis
    async function chargerChoix() {
        try {
            setChoix(await getPostulations())
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Au chargement de la page
    useEffect(() => {
        chargerChoix()
    }, [])

    // Un clic sur "Retirer" : on demande confirmation avant de supprimer
    async function retirer(postulation) {
        if (!window.confirm('Retirer le sujet « ' + postulation.sujet.titre + ' » de vos choix ?')) {
            return
        }
        setMessage('')
        setErreur('')
        try {
            await annulerPostulation(postulation.id)
            await chargerChoix()
            setMessage('Le sujet a été retiré de vos choix.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    return (
        <div>
            <div className="entete">
                <div>
                    <h1>Mes choix</h1>
                    <p>Les sujets auxquels vous avez postulé. Vous pouvez en choisir jusqu'à {MAX_SUJETS}.</p>
                </div>
                <button className="btn-principal" onClick={() => props.changerPage('sujets')}>
                    Rechercher des sujets
                </button>
            </div>

            {message !== '' && <p className="message-succes">{message}</p>}
            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            {choix === null && erreur === '' && <p>Chargement...</p>}

            {choix !== null && (
                <div className="tableau-carte">
                    {choix.length === 0 && (
                        <p className="tableau-vide">Vous n'avez encore choisi aucun sujet.</p>
                    )}

                    {choix.length > 0 && (
                        <table className="tableau">
                            <thead>
                            <tr>
                                <th>Sujet</th>
                                <th>Formation doctorale</th>
                                <th>Directeur de thèse</th>
                                <th className="colonne-action">Action</th>
                            </tr>
                            </thead>
                            <tbody>
                            {choix.map(postulation => (
                                <tr key={postulation.id}>
                                    <td>
                                        <span className="tableau-titre">{postulation.sujet.titre}</span>
                                        <span className="tableau-sous">{postulation.sujet.description}</span>
                                    </td>
                                    <td>{postulation.sujet.formationDoctorale}</td>
                                    <td>Pr. {postulation.sujet.professeur.prenom} {postulation.sujet.professeur.nom}</td>
                                    <td className="colonne-action">
                                        <button className="btn-danger" onClick={() => retirer(postulation)}>
                                            Retirer
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {choix !== null && choix.length > 0 && (
                <p className="aide">{choix.length} / {MAX_SUJETS} sujets choisis.</p>
            )}
        </div>
    )
}

export default MesChoix