import './TopBarCandidat.css'

function TopBarCandidat(props) {

    // Les initiales : 1ère lettre du prénom + 1ère lettre du nom
    const initiales = props.prenom[0] + props.nom[0]

    return (
        <header className="topbar">
            <span className="topbar-campagne">
                Campagne doctorale 2026–2027 · espace de candidature
            </span>

            <div className="topbar-user">
                <div className="topbar-nom">
                    <strong>{props.prenom} {props.nom}</strong>
                    <small>Candidat</small>
                </div>
                <div className="topbar-initiales">{initiales}</div>
                <button className="topbar-btn" onClick={props.onDeconnexion}>Déconnexion</button>
            </div>
        </header>
    )
}

export default TopBarCandidat