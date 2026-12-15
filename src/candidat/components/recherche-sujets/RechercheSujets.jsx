import { useState, useEffect } from 'react'
import './RechercheSujets.css'
import { getEtablissements, getLabos, getProfesseurs, rechercherSujets } from '../../services/candidatService'
import Pagination from '../pagination/Pagination'

// Le nombre de sujets par page
const TAILLE = 10

// Les filtres au départ : tous vides
const FILTRES_VIDES = { motCle: '', etablissementId: '', laboId: '', profId: '' }

function RechercheSujets() {

    // Les valeurs des filtres (ce que le candidat est en train de choisir)
    const [filtres, setFiltres] = useState(FILTRES_VIDES)

    // Les filtres de la dernière recherche : ils restent les mêmes quand on change de page
    const [filtresAppliques, setFiltresAppliques] = useState(FILTRES_VIDES)

    // Les listes déroulantes des filtres
    const [etablissements, setEtablissements] = useState([])
    const [labos, setLabos] = useState([])
    const [professeurs, setProfesseurs] = useState([])

    // La réponse du backend : { sujets, page, totalPages, totalSujets } (null = pas encore chargée)
    const [resultat, setResultat] = useState(null)

    // Le message d'erreur ('' = pas d'erreur)
    const [erreur, setErreur] = useState('')

    // Lance la recherche avec les filtres et le numéro de page donnés
    async function chercher(filtresUtilises, page) {
        setErreur('')
        try {
            setResultat(await rechercherSujets(filtresUtilises, page, TAILLE))
            setFiltresAppliques(filtresUtilises)
        } catch (err) {
            setErreur(err.message)
        }
    }

    // Au chargement de la page : les listes des filtres et tous les sujets
    useEffect(() => {
        async function charger() {
            try {
                setEtablissements(await getEtablissements())
                setProfesseurs(await getProfesseurs())
            } catch (err) {
                setErreur(err.message)
            }
        }
        charger()
        chercher(FILTRES_VIDES, 0)
    }, [])

    // Quand l'établissement change : on recharge les laboratoires de cet établissement
    useEffect(() => {
        async function chargerLabos() {
            try {
                setLabos(await getLabos(filtres.etablissementId))
            } catch (err) {
                setErreur(err.message)
            }
        }
        chargerLabos()
    }, [filtres.etablissementId])

    function changer(e) {
        if (e.target.name === 'etablissementId') {
            // Nouvel établissement : le laboratoire choisi avant n'est plus valable
            setFiltres({ ...filtres, etablissementId: e.target.value, laboId: '' })
        } else {
            setFiltres({ ...filtres, [e.target.name]: e.target.value })
        }
    }

    function valider(e) {
        e.preventDefault() // empêche le rechargement de la page
        chercher(filtres, 0) // une nouvelle recherche commence à la 1ère page
    }

    // Un clic sur un bouton de la pagination : mêmes filtres, autre page
    function changerPage(page) {
        chercher(filtresAppliques, page)
    }

    return (
        <div>
            <div className="entete">
                <div>
                    <h1>Recherche des sujets</h1>
                    <p>Choisissez jusqu'à 3 sujets.</p>
                </div>
            </div>

            <form className="carte filtres" onSubmit={valider}>
                <div className="champ champ-large">
                    <label htmlFor="motCle">Mot-clé</label>
                    <input id="motCle" name="motCle" placeholder="Titre ou description du sujet" value={filtres.motCle} onChange={changer} />
                </div>

                <div className="champ">
                    <label htmlFor="etablissementId">Établissement</label>
                    <select id="etablissementId" name="etablissementId" value={filtres.etablissementId} onChange={changer}>
                        <option value="">Tous</option>
                        {etablissements.map(etab => (
                            <option key={etab.idEtablissement} value={etab.idEtablissement}>{etab.nomEtablissement}</option>
                        ))}
                    </select>
                </div>

                <div className="champ">
                    <label htmlFor="laboId">Laboratoire</label>
                    <select id="laboId" name="laboId" value={filtres.laboId} onChange={changer}>
                        <option value="">Tous</option>
                        {labos.map(labo => (
                            <option key={labo.id} value={labo.id}>{labo.nomLaboratoire}</option>
                        ))}
                    </select>
                </div>

                <div className="champ">
                    <label htmlFor="profId">Directeur de thèse</label>
                    <select id="profId" name="profId" value={filtres.profId} onChange={changer}>
                        <option value="">Tous</option>
                        {professeurs.map(prof => (
                            <option key={prof.id} value={prof.id}>Pr. {prof.prenom} {prof.nom}</option>
                        ))}
                    </select>
                </div>

                <button type="submit" className="btn-principal">Rechercher</button>
            </form>

            {erreur !== '' && <p className="message-erreur">{erreur}</p>}

            {resultat === null && erreur === '' && <p>Chargement...</p>}

            {resultat !== null && (
                <div>
                    <p className="nombre-resultats">{resultat.totalSujets} sujet(s) trouvé(s)</p>

                    <div className="tableau-carte">
                        {resultat.sujets.length === 0 && (
                            <p className="tableau-vide">Aucun sujet ne correspond à votre recherche.</p>
                        )}

                        {resultat.sujets.length > 0 && (
                            <table className="tableau">
                                <thead>
                                <tr>
                                    <th>Sujet</th>
                                    <th>Formation doctorale</th>
                                    <th>Directeur de thèse</th>
                                </tr>
                                </thead>
                                <tbody>
                                {resultat.sujets.map(sujet => (
                                    <tr key={sujet.id}>
                                        <td>
                                            <span className="tableau-titre">{sujet.titre}</span>
                                            <span className="tableau-sous">{sujet.description}</span>
                                        </td>
                                        <td>{sujet.formationDoctorale}</td>
                                        <td>
                                            <span className="tableau-titre">Pr. {sujet.professeur.prenom} {sujet.professeur.nom}</span>
                                            {sujet.coDirecteur && (
                                                <span className="tableau-sous">
                                                        Co-directeur : Pr. {sujet.coDirecteur.prenom} {sujet.coDirecteur.nom}
                                                    </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {resultat.totalPages > 0 && (
                        <Pagination
                            page={resultat.page}
                            totalPages={resultat.totalPages}
                            taille={TAILLE}
                            changerPage={changerPage}
                        />
                    )}
                </div>
            )}
        </div>
    )
}

export default RechercheSujets