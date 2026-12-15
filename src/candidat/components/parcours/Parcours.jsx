import { useState, useEffect } from 'react'
import './Parcours.css'
import { getBac, getParcours } from '../../services/candidatService'
import { NIVEAUX } from '../../utils/listes'
import FormulaireBac from './FormulaireBac'
import FormulaireDiplome from './FormulaireDiplome'

function Parcours(props) {

    // Le bac et les 3 niveaux enregistrés dans le backend (null = pas encore chargés)
    const [bac, setBac] = useState(null)
    const [parcours, setParcours] = useState(null)

    // L'onglet affiché : 'diplome', 'licence' ou 'master'
    const [onglet, setOnglet] = useState('diplome')

    // Le message d'erreur du chargement ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    // Au chargement de la page : le bac et le parcours du candidat
    useEffect(() => {
        async function charger() {
            try {
                const b = await getBac()
                const p = await getParcours()
                setBac(b)
                setParcours(p)
            } catch (err) {
                setErreur(err.message)
            }
        }
        charger()
    }, [])

    // Un niveau vient d'être enregistré : on le met à jour dans le parcours
    function niveauEnregistre(diplome) {
        setParcours({ ...parcours, [onglet]: diplome })
    }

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

            {erreur === '' && parcours === null && <p>Chargement...</p>}

            {parcours !== null && (
                <div>
                    <FormulaireBac bac={bac} onEnregistre={setBac} />

                    <div className="carte">
                        <h2 className="carte-titre">Parcours universitaire</h2>

                        <div className="onglets">
                            {NIVEAUX.map(niveau => (
                                <button
                                    key={niveau.cle}
                                    className={onglet === niveau.cle ? 'onglet actif' : 'onglet'}
                                    onClick={() => setOnglet(niveau.cle)}
                                >
                                    {niveau.titre}
                                    {/* Le point vert : ce niveau est déjà rempli */}
                                    {parcours[niveau.cle] && <span className="onglet-point"></span>}
                                </button>
                            ))}
                        </div>

                        {/* key={onglet} : React recrée le formulaire à chaque changement d'onglet */}
                        <FormulaireDiplome
                            key={onglet}
                            niveau={onglet}
                            diplome={parcours[onglet]}
                            onEnregistre={niveauEnregistre}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

export default Parcours