import { useState, useEffect } from 'react'
import { getUtilisateur, deconnexion } from './candidat/services/candidatService'
import Connexion from './candidat/components/connexion/Connexion'
import Inscription from './candidat/components/inscription/Inscription'
import EspaceCandidat from './candidat/components/espace/EspaceCandidat'

function App() {

  // L'utilisateur connecté (null = personne n'est connecté)
  const [utilisateur, setUtilisateur] = useState(null)

  // true tant qu'on attend la réponse du backend au démarrage
  const [chargement, setChargement] = useState(true)

  // Quand personne n'est connecté : 'connexion' ou 'inscription'
  const [ecran, setEcran] = useState('connexion')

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
    setEcran('connexion')
  }

  if (chargement) {
    return <p>Chargement...</p>
  }

  // Personne n'est connecté : la page d'inscription ou de connexion
  if (utilisateur === null) {
    if (ecran === 'inscription') {
      return <Inscription onConnexion={setUtilisateur} onRetour={() => setEcran('connexion')} />
    }
    return <Connexion onConnexion={setUtilisateur} onInscription={() => setEcran('inscription')} />
  }

  // Le rôle décide de l'espace affiché
  if (utilisateur.groups.includes('CANDIDAT')) {
    return <EspaceCandidat utilisateur={utilisateur} onDeconnexion={seDeconnecter} />
  }

  return <p>Votre espace n'est pas encore disponible.</p>
}

export default App