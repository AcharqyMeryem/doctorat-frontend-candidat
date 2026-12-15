import { useState, useEffect } from 'react'
import './Profil.css'
import { getProfil, enregistrerProfil, getPays, envoyerCv, envoyerPhoto } from '../../services/candidatService'

// Les champs du formulaire : les mêmes noms que dans CandidatDto (backend)
const CHAMPS = [
    'nom', 'prenom', 'email', 'cne', 'cin', 'nomCandidatAr', 'prenomCandidatAr',
    'dateDeNaissance', 'sexe', 'villeDeNaissance', 'villeDeNaissanceAr',
    'adresse', 'adresseAr', 'ville', 'paysId', 'telCandidat',
    'situationFamiliale', 'typeDeHandiCape', 'fonctionaire'
]

// Prépare les valeurs du formulaire : un champ vide (null) devient ''
function versFormulaire(profil) {
    const form = {}
    for (const champ of CHAMPS) {
        form[champ] = profil[champ] === null || profil[champ] === undefined ? '' : profil[champ]
    }
    return form
}

function Profil() {

    // Le profil tel qu'il est enregistré dans le backend (null = pas encore chargé)
    const [profil, setProfil] = useState(null)

    // Les valeurs du formulaire (ce que le candidat est en train de modifier)
    const [form, setForm] = useState(null)

    // Change après chaque envoi de photo, pour que le navigateur recharge l'image
    const [versionPhoto, setVersionPhoto] = useState(Date.now())

    // La liste des pays pour la liste déroulante
    const [pays, setPays] = useState([])

    // Les messages vert et rouge ('' = pas de message)
    const [message, setMessage] = useState('')
    const [erreur, setErreur] = useState('')

    // Au chargement de la page : le profil et la liste des pays
    useEffect(() => {
        async function charger() {
            try {
                const p = await getProfil()
                const listePays = await getPays()
                setProfil(p)
                setForm(versFormulaire(p))
                setPays(listePays)
            } catch (err) {
                setErreur(err.message)
            }
        }
        charger()
    }, [])

    // Un seul gestionnaire pour tous les champs : le "name" du champ dit quelle valeur changer
    function changer(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    async function enregistrer(e) {
        e.preventDefault() // empêche le rechargement de la page
        setMessage('')
        setErreur('')

        try {
            const p = await enregistrerProfil({
                ...form,
                paysId: Number(form.paysId),
                fonctionaire: form.fonctionaire === true
            })
            setProfil(p)
            setForm(versFormulaire(p))
            setMessage('Vos informations ont été enregistrées.')
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Le candidat a choisi un fichier : on l'envoie tout de suite
    async function choisirFichier(e, type) {
        const fichier = e.target.files[0]
        e.target.value = '' // pour pouvoir choisir le même fichier une autre fois
        if (!fichier) {
            return
        }
        setMessage('')
        setErreur('')

        try {
            if (type === 'cv') {
                setProfil(await envoyerCv(fichier))
                setMessage('Votre CV a été envoyé.')
            } else {
                setProfil(await envoyerPhoto(fichier))
                setVersionPhoto(Date.now())
                setMessage('Votre photo a été envoyée.')
            }
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Tant que le profil n'est pas chargé
    if (form === null) {
        if (erreur !== '') {
            return <p className="message-erreur">{erreur}</p>
        }
        return <p>Chargement...</p>
    }

    // Le candidat existe dans la base seulement après le premier enregistrement (il a un CNE)
    const profilEnregistre = profil.cne !== null && profil.cne !== undefined && profil.cne !== ''

    // Les initiales, affichées tant qu'il n'y a pas de photo
    const initiales = profil.prenom[0] + profil.nom[0]

    return (
        <div>
            <div className="entete">
                <div>
                    <h1>Mon profil</h1>
                    <p>Ces informations figurent sur votre dossier de candidature.</p>
                </div>
            </div>

            {message !== '' && <p className="message-succes">{message}</p>}
            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            <div className="carte">
                <h2 className="carte-titre">Photo et CV</h2>

                {!profilEnregistre && (
                    <p className="profil-aide">
                        Enregistrez d'abord vos informations personnelles : vous pourrez ensuite envoyer votre photo et votre CV.
                    </p>
                )}

                {profilEnregistre && (
                    <div className="profil-documents">

                        <div className="profil-photo">
                            {profil.photoDeposee
                                ? <img src={'/api/candidat/photo?v=' + versionPhoto} alt="Photo du candidat" />
                                : initiales}
                        </div>

                        <div className="profil-fichiers">

                            <div className="profil-fichier">
                                <div className="profil-fichier-nom">
                                    <strong>Photo</strong>
                                    <small>Format JPG ou PNG</small>
                                </div>
                                {profil.photoDeposee
                                    ? <span className="badge badge-vert">Déposée</span>
                                    : <span className="badge badge-jaune">Non déposée</span>}
                                <label className="btn-secondaire">
                                    {profil.photoDeposee ? 'Remplacer' : 'Choisir un fichier'}
                                    <input type="file" accept=".jpg,.jpeg,.png" hidden onChange={e => choisirFichier(e, 'photo')} />
                                </label>
                            </div>

                            <div className="profil-fichier">
                                <div className="profil-fichier-nom">
                                    <strong>Curriculum vitae</strong>
                                    <small>Format PDF</small>
                                </div>
                                {profil.cvDepose
                                    ? <span className="badge badge-vert">Déposé</span>
                                    : <span className="badge badge-jaune">Non déposé</span>}
                                {profil.cvDepose && (
                                    <a className="btn-secondaire" href="/api/candidat/cv" target="_blank" rel="noreferrer">Voir</a>
                                )}
                                <label className="btn-secondaire">
                                    {profil.cvDepose ? 'Remplacer' : 'Choisir un fichier'}
                                    <input type="file" accept=".pdf" hidden onChange={e => choisirFichier(e, 'cv')} />
                                </label>
                            </div>

                        </div>
                    </div>
                )}
            </div>

            <form className="carte" onSubmit={enregistrer}>
                <h2 className="carte-titre">Informations personnelles</h2>

                <div className="grille-2">

                    {/* Nom, prénom et email viennent du compte : on ne les modifie pas ici */}
                    <div className="champ">
                        <label htmlFor="nom">Nom</label>
                        <input id="nom" value={form.nom} disabled />
                    </div>
                    <div className="champ">
                        <label htmlFor="prenom">Prénom</label>
                        <input id="prenom" value={form.prenom} disabled />
                    </div>

                    <div className="champ">
                        <label htmlFor="nomCandidatAr">Nom (en arabe)</label>
                        <input id="nomCandidatAr" name="nomCandidatAr" dir="rtl" value={form.nomCandidatAr} onChange={changer} />
                    </div>
                    <div className="champ">
                        <label htmlFor="prenomCandidatAr">Prénom (en arabe)</label>
                        <input id="prenomCandidatAr" name="prenomCandidatAr" dir="rtl" value={form.prenomCandidatAr} onChange={changer} />
                    </div>

                    <div className="champ">
                        <label htmlFor="cne">CNE<span className="obligatoire">*</span></label>
                        <input id="cne" name="cne" value={form.cne} onChange={changer} required />
                    </div>
                    <div className="champ">
                        <label htmlFor="cin">CIN<span className="obligatoire">*</span></label>
                        <input id="cin" name="cin" value={form.cin} onChange={changer} required />
                    </div>

                    <div className="champ">
                        <label htmlFor="dateDeNaissance">Date de naissance<span className="obligatoire">*</span></label>
                        <input id="dateDeNaissance" name="dateDeNaissance" type="date" value={form.dateDeNaissance} onChange={changer} required />
                    </div>
                    <div className="champ">
                        <label htmlFor="sexe">Sexe</label>
                        <select id="sexe" name="sexe" value={form.sexe} onChange={changer}>
                            <option value="">Choisir...</option>
                            <option value="F">Féminin</option>
                            <option value="M">Masculin</option>
                        </select>
                    </div>

                    <div className="champ">
                        <label htmlFor="villeDeNaissance">Ville de naissance<span className="obligatoire">*</span></label>
                        <input id="villeDeNaissance" name="villeDeNaissance" value={form.villeDeNaissance} onChange={changer} required />
                    </div>
                    <div className="champ">
                        <label htmlFor="villeDeNaissanceAr">Ville de naissance (en arabe)</label>
                        <input id="villeDeNaissanceAr" name="villeDeNaissanceAr" dir="rtl" value={form.villeDeNaissanceAr} onChange={changer} />
                    </div>

                    <div className="champ">
                        <label htmlFor="adresse">Adresse<span className="obligatoire">*</span></label>
                        <input id="adresse" name="adresse" value={form.adresse} onChange={changer} required />
                    </div>
                    <div className="champ">
                        <label htmlFor="adresseAr">Adresse (en arabe)</label>
                        <input id="adresseAr" name="adresseAr" dir="rtl" value={form.adresseAr} onChange={changer} />
                    </div>

                    <div className="champ">
                        <label htmlFor="ville">Ville<span className="obligatoire">*</span></label>
                        <input id="ville" name="ville" value={form.ville} onChange={changer} required />
                    </div>
                    <div className="champ">
                        <label htmlFor="paysId">Pays<span className="obligatoire">*</span></label>
                        <select id="paysId" name="paysId" value={form.paysId} onChange={changer} required>
                            <option value="">Choisir...</option>
                            {pays.map(p => (
                                <option key={p.id} value={p.id}>{p.nom}</option>
                            ))}
                        </select>
                    </div>

                    <div className="champ">
                        <label htmlFor="telCandidat">Téléphone</label>
                        <input id="telCandidat" name="telCandidat" type="tel" value={form.telCandidat} onChange={changer} />
                    </div>
                    <div className="champ">
                        <label htmlFor="email">Email</label>
                        <input id="email" value={form.email} disabled />
                    </div>

                    <div className="champ">
                        <label htmlFor="situationFamiliale">Situation familiale</label>
                        <select id="situationFamiliale" name="situationFamiliale" value={form.situationFamiliale} onChange={changer}>
                            <option value="">Choisir...</option>
                            <option value="Célibataire">Célibataire</option>
                            <option value="Marié(e)">Marié(e)</option>
                            <option value="Divorcé(e)">Divorcé(e)</option>
                            <option value="Veuf(ve)">Veuf(ve)</option>
                        </select>
                    </div>
                    <div className="champ">
                        <label htmlFor="typeDeHandiCape">Handicap (si concerné)</label>
                        <input id="typeDeHandiCape" name="typeDeHandiCape" value={form.typeDeHandiCape} onChange={changer} />
                    </div>

                </div>

                <label className="profil-case">
                    <input
                        type="checkbox"
                        checked={form.fonctionaire === true}
                        onChange={e => setForm({ ...form, fonctionaire: e.target.checked })}
                    />
                    Je suis fonctionnaire
                </label>

                <div className="carte-actions">
                    <button type="submit" className="btn-principal">Enregistrer</button>
                </div>
            </form>
        </div>
    )
}

export default Profil