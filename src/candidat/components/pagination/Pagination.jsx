import './Pagination.css'

function Pagination(props) {

    // Les numéros des pages : 0, 1, 2... (le backend compte les pages à partir de 0)
    const numeros = []
    for (let i = 0; i < props.totalPages; i++) {
        numeros.push(i)
    }

    return (
        <div className="pagination">
            {/* Pour l'affichage, on ajoute 1 : la page 0 s'affiche "Page 1" */}
            <span className="pagination-info">
                Page {props.page + 1} sur {props.totalPages} · {props.taille} éléments par page
            </span>

            <div className="pagination-boutons">
                <button
                    className="pagination-btn"
                    disabled={props.page === 0}
                    onClick={() => props.changerPage(props.page - 1)}
                >
                    Précédent
                </button>

                {numeros.map(numero => (
                    <button
                        key={numero}
                        className={numero === props.page ? 'pagination-btn actif' : 'pagination-btn'}
                        onClick={() => props.changerPage(numero)}
                    >
                        {numero + 1}
                    </button>
                ))}

                <button
                    className="pagination-btn"
                    disabled={props.page === props.totalPages - 1}
                    onClick={() => props.changerPage(props.page + 1)}
                >
                    Suivant
                </button>
            </div>
        </div>
    )
}

export default Pagination