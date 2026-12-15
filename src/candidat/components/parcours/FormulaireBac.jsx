import { useState } from 'react'
import { enregistrerBac, envoyerReleve } from '../../services/candidatService'
import { MENTIONS, SERIES_BAC } from '../../utils/listes'

// Les champs du formulaire : les mêmes noms que dans BacDto (backend)
const CHAMPS = ['serie', 'anneeBac', 'mention', 'moyenne', 'lycee', 'academie', 'ville', 'province', 'pays']

// Prépare les valeurs du formulaire : un champ vide (null) devient ''
function versFormulaire(bac) {
    const form = {}
    for (const champ of CHAMPS) {
        form[champ] = bac[champ] === null || bac[champ] === undefined ? '' : bac[champ]
    }
    return form
}

function FormulaireBac(props) {

    // Les valeurs du formulaire, remplies avec le bac reçu du parent (props.bac)
    const [form, setForm] = useState(versFormulaire(props.bac))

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
            const bac = await enregistrerBac({
                ...form,
                anneeBac: Number(form.anneeBac),
                moyenne: form.moyenne === '' ? null : Number(form.moyenne)
            })
            setForm(versFormulaire(bac))
            props.onEnregistre(bac) // le parent garde le bac à jour
            setMessage('Le baccalauréat a été enregistré.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Le candidat a choisi le relevé du bac : on l'envoie tout de suite
    async function choisirReleve(e) {
        const fichier = e.target.files[0]
        e.target.value = '' // pour pouvoir choisir le même fichier une autre fois
        if (!fichier) {
            return
        }
        setMessage('')
        setErreur('')

        try {
            await envoyerReleve('bac', fichier)
            props.onEnregistre({ ...props.bac, releveDepose: true }) // le parent sait que le relevé est déposé
            setMessage('Le relevé de notes du bac a été envoyé.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Le relevé n'est accepté qu'après l'enregistrement du bac (le bac a une série)
    const bacEnregistre = props.bac.serie !== null && props.bac.serie !== undefined && props.bac.serie !== ''

    return (
        <form className="carte" onSubmit={enregistrer}>
            <h2 className="carte-titre">Baccalauréat</h2>

            {message !== '' && <p className="message-succes">{message}</p>}
            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            <div className="grille-2">

                <div className="champ">
                    <label htmlFor="serie">Série<span className="obligatoire">*</span></label>
                    <select id="serie" name="serie" value={form.serie} onChange={changer} required>
                        <option value="">Choisir...</option>
                        {SERIES_BAC.map(serie => (
                            <option key={serie} value={serie}>{serie}</option>
                        ))}
                    </select>
                </div>
                <div className="champ">
                    <label htmlFor="anneeBac">Année d'obtention<span className="obligatoire">*</span></label>
                    <input id="anneeBac" name="anneeBac" type="number" value={form.anneeBac} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="mention">Mention<span className="obligatoire">*</span></label>
                    <select id="mention" name="mention" value={form.mention} onChange={changer} required>
                        <option value="">Choisir...</option>
                        {MENTIONS.map(mention => (
                            <option key={mention} value={mention}>{mention}</option>
                        ))}
                    </select>
                </div>
                <div className="champ">
                    <label htmlFor="moyenne">Moyenne générale</label>
                    <input id="moyenne" name="moyenne" type="number" step="0.01" value={form.moyenne} onChange={changer} />
                </div>

                <div className="champ">
                    <label htmlFor="lycee">Lycée<span className="obligatoire">*</span></label>
                    <input id="lycee" name="lycee" value={form.lycee} onChange={changer} required />
                </div>
                <div className="champ">
                    <label htmlFor="academie">Académie</label>
                    <input id="academie" name="academie" value={form.academie} onChange={changer} />
                </div>

                <div className="champ">
                    <label htmlFor="ville">Ville<span className="obligatoire">*</span></label>
                    <input id="ville" name="ville" value={form.ville} onChange={changer} required />
                </div>
                <div className="champ">
                    <label htmlFor="province">Province<span className="obligatoire">*</span></label>
                    <input id="province" name="province" value={form.province} onChange={changer} required />
                </div>

                <div className="champ">
                    <label htmlFor="pays">Pays<span className="obligatoire">*</span></label>
                    <input id="pays" name="pays" value={form.pays} onChange={changer} required />
                </div>

            </div>

            {bacEnregistre && (
                <div className="ligne-fichier">
                    <div className="ligne-fichier-nom">
                        <strong>Relevé de notes du bac</strong>
                        <small>Format PDF</small>
                    </div>
                    {props.bac.releveDepose
                        ? <span className="badge badge-vert">Déposé</span>
                        : <span className="badge badge-jaune">Non déposé</span>}
                    {props.bac.releveDepose && (
                        <a className="btn-secondaire" href="/api/candidat/releve/bac" target="_blank" rel="noreferrer">Voir</a>
                    )}
                    <label className="btn-secondaire">
                        {props.bac.releveDepose ? 'Remplacer' : 'Choisir un fichier'}
                        <input type="file" accept=".pdf" hidden onChange={choisirReleve} />
                    </label>
                </div>
            )}

            {!bacEnregistre && (
                <p className="aide">Le relevé de notes pourra être envoyé après l'enregistrement du bac.</p>
            )}

            <div className="carte-actions">
                <button type="submit" className="btn-principal">Enregistrer le bac</button>
            </div>
        </form>
    )
}

export default FormulaireBac