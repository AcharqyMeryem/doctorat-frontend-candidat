import './SidebarCandidat.css'

function SidebarCandidat(props) {

    // La liste des liens du menu candidat (un tableau d'objets)
    const menu = [
        { id: 'profil', titre: 'Mon profil' },
        { id: 'parcours', titre: 'Mon parcours' },
        { id: 'sujets', titre: 'Recherche des sujets' },
        { id: 'choix', titre: 'Mes choix' },
        { id: 'notifications', titre: 'Notifications' },
        { id: 'resultats', titre: 'Résultats et inscription' }
    ]

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="logo-carre">
                    <img src="/assets/images/usmba-logo-mini.png" alt="USMBA" />
                </div>
                <div>
                    <h2>eDoctorat</h2>
                    <p>USMBA · Fès</p>
                </div>
            </div>

            <p className="sidebar-titre">ESPACE CANDIDAT</p>

            {menu.map(item => (
                <button
                    key={item.id}
                    className={props.page === item.id ? 'sidebar-lien actif' : 'sidebar-lien'}
                    onClick={() => props.changerPage(item.id)}
                >
                    {item.titre}
                </button>
            ))}

        </aside>
    )
}

export default SidebarCandidat