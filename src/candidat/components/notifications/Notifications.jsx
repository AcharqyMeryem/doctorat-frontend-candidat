import { useState, useEffect } from 'react'
import './Notifications.css'
import { getNotifications } from '../../services/candidatService'

// "2027-01-15" devient "15/01/2027"
function formatDate(date) {
    if (!date) {
        return '-'
    }
    return date.split('-').reverse().join('/')
}

// "10:00:00" devient "10:00"
function formatHeure(heure) {
    if (!heure) {
        return '-'
    }
    return heure.substring(0, 5)
}

function Notifications(props) {

    // Les notifications (null = pas encore chargées)
    const [notifications, setNotifications] = useState(null)

    // Le message d'erreur ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    // Au chargement de la page
    useEffect(() => {
        async function charger() {
            try {
                setNotifications(await getNotifications())
            } catch (err) {
                setErreur(err.message)
            }
        }
        charger()
    }, [])

    return (
        <div>
            <div className="entete">
                <div>
                    <h1>Notifications</h1>
                    <p>Vos convocations et vos résultats.</p>
                </div>
            </div>

            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            {notifications === null && erreur === '' && <p>Chargement...</p>}

            {notifications !== null && notifications.length === 0 && (
                <div className="carte">
                    <p className="tableau-vide">Vous n'avez aucune notification pour le moment.</p>
                </div>
            )}

            {notifications !== null && notifications.map(notif => (
                <div className="carte" key={notif.id}>

                    {/* Convocation à l'entretien devant la commission */}
                    {notif.type === 'COMMISSION' && (
                        <div>
                            <div className="notif-haut">
                                <h2>Convocation à l'entretien</h2>
                                <span className="badge badge-jaune">Convocation</span>
                            </div>
                            <p className="notif-texte">
                                Vous êtes convoqué(e) à un entretien pour le sujet « {notif.sujetTitre} ».
                            </p>
                            <div className="notif-details">
                                <span><small>Date</small>{formatDate(notif.dateCommission)}</span>
                                <span><small>Heure</small>{formatHeure(notif.heure)}</span>
                                <span><small>Lieu</small>{notif.lieu ? notif.lieu : '-'}</span>
                            </div>
                        </div>
                    )}

                    {/* Le résultat d'un sujet est publié */}
                    {notif.type === 'RESULTAT' && (
                        <div>
                            <div className="notif-haut">
                                <h2>Résultat disponible</h2>
                                <span className="badge badge-vert">Résultat</span>
                            </div>
                            <p className="notif-texte">
                                Le résultat pour le sujet « {notif.sujetTitre} » est disponible.
                            </p>
                            <div className="notif-action">
                                <button className="btn-secondaire" onClick={() => props.changerPage('resultats')}>
                                    Voir mes résultats
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            ))}
        </div>
    )
}

export default Notifications