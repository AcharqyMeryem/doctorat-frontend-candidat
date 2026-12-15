import { useState } from 'react'
import { enregistrerNiveau } from '../../services/candidatService'
import { MENTIONS, TYPES_PAR_NIVEAU } from '../../utils/listes'

// Les champs du formulaire : les mêmes noms que dans DiplomeDto (backend)
const CHAMPS = ['intitule', 'specialite', 'etablissement', 'moyenGenerale', 'mention', 'dateCommission', 'ville', 'province', 'pays']

// Prépare les valeurs du formulaire : un champ vide (null) devient ''
// diplome peut être null (niveau pas encore rempli) : alors tout est vide
function versFormulaire(diplome) {
    const form = {}
    for (const champ of CHAMPS) {
        if (!diplome || diplome[champ] === null || diplome[champ] === undefined) {
            form[champ] = ''
        } else {
            form[champ] = diplome[champ]
        }
    }
    return form
}

// "le diplôme", "la licence", "le master" : pour des textes corrects en français
const TITRES = { diplome: 'le diplôme', licence: 'la licence', master: 'le master' }

function FormulaireDiplome(props) {

    // Les valeurs du formulaire, remplies avec le diplôme reçu du parent
    const [form, setForm] = useState(versFormulaire(props.diplome))

    // Les messages vert et rouge ('' = pas de message)
    const [message, setMessage] = useState('')
    const [erreur, setErreur] = useState('')

    // Un seul gestionnaire pour tous les champs : le "name" du champ dit quelle valeur changer
    function changer(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    async function enregistrer(e) {
        e.preventDefault() // empêche le rechargement de la page
        setMessage('')
        setErreur('')

        try {
            const diplome = await enregistrerNiveau(props.niveau, {
                ...form,
                moyenGenerale: Number(form.moyenGenerale)
            })
            setForm(versFormulaire(diplome))
            props.onEnregistre(diplome) // le parent garde le parcours à jour
            setMessage('Les informations ont été enregistrées.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    return (
        <form onSubmit={enregistrer}>

            {message !== '' && <p className="message-succes">{message}</p>}
            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            {/* Les id commencent par "dip-" : le formulaire du bac utilise déjà "ville", "pays"... */}
            <div className="grille-2">

                <div className="champ">
                    <label htmlFor="dip-intitule">Type de diplôme<span className="obligatoire">*</span></label>
                    <select id="dip-intitule" name="intitule" value={form.intitule} onChange={changer} required>
                        <option value="">Choisir...</option>
                        {TYPES_PAR_NIVEAU[props.niveau].map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
                <div className="champ">
                    <label htmlFor="dip-specialite">Filière<span className="obligatoire">*</span></label>
                    <input id="dip-specialite" name="specialite" value={form.specialite} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="dip-etablissement">Université / établissement<span className="obligatoire">*</span></label>
                    <input id="dip-etablissement" name="etablissement" value={form.etablissement} onChange={changer} required />
                </div>
                <div className="champ">
                    <label htmlFor="dip-moyenGenerale">Moyenne générale (sur 20)<span className="obligatoire">*</span></label>
                    <input id="dip-moyenGenerale" name="moyenGenerale" type="number" step="0.01" min="0" max="20" value={form.moyenGenerale} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="dip-mention">Mention<span className="obligatoire">*</span></label>
                    <select id="dip-mention" name="mention" value={form.mention} onChange={changer} required>
                        <option value="">Choisir...</option>
                        {MENTIONS.map(mention => (
                            <option key={mention} value={mention}>{mention}</option>
                        ))}
                    </select>
                </div>
                <div className="champ">
                    <label htmlFor="dip-dateCommission">Date d'obtention<span className="obligatoire">*</span></label>
                    <input id="dip-dateCommission" name="dateCommission" type="date" value={form.dateCommission} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="dip-ville">Ville<span className="obligatoire">*</span></label>
                    <input id="dip-ville" name="ville" value={form.ville} onChange={changer} required />
                </div>
                <div className="champ">
                    <label htmlFor="dip-province">Province<span className="obligatoire">*</span></label>
                    <input id="dip-province" name="province" value={form.province} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="dip-pays">Pays<span className="obligatoire">*</span></label>
                    <input id="dip-pays" name="pays" value={form.pays} onChange={changer} required />
                </div>

            </div>

            <div className="carte-actions">
                <button type="submit" className="btn-principal">Enregistrer {TITRES[props.niveau]}</button>
            </div>
        </form>
     )
}

export default FormulaireDiplome


