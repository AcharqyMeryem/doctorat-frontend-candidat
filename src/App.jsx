import { useState, useEffect } from 'react'
import { getUtilisateur, deconnexion } from './candidat/services/candidatService'
import Connexion from './candidat/components/connexion/Connexion'
import EspaceCandidat from './candidat/components/espace/EspaceCandidat'

function App() {

  // L'utilisateur connecté (null = personne n'est connecté)
  const [utilisateur, setUtilisateur] = useState(null)

  // true tant qu'on attend la réponse du backend au démarrage
  const [chargement, setChargement] = useState(true)

  // Au démarrage : on demande au backend si une session existe déjà
  useEffect(() => {
    getUtilisateur().then(u => {
      setUtilisateur(u)
      setChargement(false)
    })
  }, [])

  async function seDeconnecter() {
    await deconnexion()
    setUtilisateur(null)
  }

  if (chargement) {
    return <p>Chargement...</p>
  }

  // Personne n'est connecté : la page de connexion
  if (utilisateur === null) {
    return <Connexion onConnexion={setUtilisateur} />
  }

  // Le rôle décide de l'espace affiché
  if (utilisateur.groups.includes('CANDIDAT')) {
    return <EspaceCandidat utilisateur={utilisateur} onDeconnexion={seDeconnecter} />
  }

  return <p>Votre espace n'est pas encore disponible.</p>
}

export default App