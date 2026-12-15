// Les listes des menus déroulants, reprises des "enums" du frontend Angular (src/app/enums)

// MentionEnum
export const MENTIONS = ['Passable', 'Assez bien', 'Bien', 'Très bien', 'Excellent']

// BacOption
export const SERIES_BAC = [
    'Sciences Maths A',
    'Sciences Maths B',
    'Sciences de la Vie et de la Terre',
    'Sciences Physiques et Chimiques',
    'Sciences Economiques',
    'Techniques de Gestion et de Comptabilité',
    'Sciences agronomiques',
    'Sciences et Technologies Electriques',
    'Sciences et Technologies Mécaniques',
    'Arts Appliqués',
    'Sciences Humaines',
    'Sciences de la Chariaâ',
    'Sciences de Langue Arabe'
]

// DiplomeType, regroupés par niveau (les 3 onglets du parcours universitaire)
export const TYPES_PAR_NIVEAU = {
    diplome: [
        'DUT - Diplôme Universitaire de Technologie',
        "DEUG - Diplôme d'Études Universitaires Générales",
        "DEUST - Diplôme d'Études Universitaires Scientifiques et Techniques",
        'BTS - Brevet de Technicien Supérieur',
        'DTS - Diplôme de Technicien Spécialisé'
    ],
    licence: ['Licence Fondamentale', 'Licence Professionnelle', "Licence d'Excellence"],
    master: [
        'Master',
        'Master Spécialisé',
        'Master en Sciences et Techniques',
        "Diplôme d'Ingénieur (cycle ingénieur)",
        'Doctorat en Médecine'
    ]
}

// Les 3 onglets : "cle" est le {niveau} attendu par le backend dans l'adresse
export const NIVEAUX = [
    { cle: 'diplome', titre: 'Diplôme (Bac+2)' },
    { cle: 'licence', titre: 'Licence' },
    { cle: 'master', titre: 'Master' }
]