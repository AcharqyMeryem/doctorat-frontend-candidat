import { useState } from 'react'
import './EspaceCandidat.css'
import SidebarCandidat from '../sidebar/SidebarCandidat'
import TopBarCandidat from '../topbar/TopBarCandidat'
import Profil from '../profil/Profil'
import Parcours from '../parcours/Parcours'
import RechercheSujets from '../recherche-sujets/RechercheSujets'
import MesChoix from '../mes-choix/MesChoix'
import Notifications from '../notifications/Notifications'
import Resultats from '../resultats/Resultats'

function EspaceCandidat(props) {

    // La page affichée : au début, le profil
    const [page, setPage] = useState('profil')

    return (
        <div className="espace">

            <SidebarCandidat page={page} changerPage={setPage} />

            <div className="espace-droite">
                <TopBarCandidat
                    prenom={props.utilisateur.prenom}
                    nom={props.utilisateur.nom}
                    onDeconnexion={props.onDeconnexion}
                />

                <main className="espace-contenu">
                    {page === 'profil' && <Profil />}
                    {page === 'parcours' && <Parcours changerPage={setPage} />}
                    {page === 'sujets' && <RechercheSujets changerPage={setPage} />}
                    {page === 'choix' && <MesChoix changerPage={setPage} />}
                    {page === 'notifications' && <Notifications changerPage={setPage} />}
                    {page === 'resultats' && <Resultats />}
                </main>
            </div>

        </div>
    )
}

export default EspaceCandidat