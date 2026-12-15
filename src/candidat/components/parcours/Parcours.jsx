import { useState, useEffect } from 'react'
import { getBac } from '../../services/candidatService'
import FormulaireBac from './FormulaireBac'

function Parcours(props) {

    // Le bac enregistré dans le backend (null = pas encore chargé)
    const [bac, setBac] = useState(null)

    // Le message d'erreur du chargement ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    // Au chargement de la page : le bac du candidat
    useEffect(() => {
        async function charger() {
            try {
                setBac(await getBac())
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
                    <h1>Mon parcours</h1>
                    <p>Renseignez votre baccalauréat et vos diplômes.</p>
                </div>
            </div>

            {/* Le backend refuse le parcours tant que le profil n'est pas enregistré */}
            {erreur !== '' && (
                <div className="carte">
                    <p className="message-erreur">{erreur}</p>
                    <button className="btn-principal" onClick={() => props.changerPage('profil')}>
                        Aller à Mon profil
                    </button>
                </div>
            )}

            {erreur === '' && bac === null && <p>Chargement...</p>}

            {bac !== null && <FormulaireBac bac={bac} onEnregistre={setBac} />}
        </div>
    )
}

export default Parcours