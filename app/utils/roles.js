export const ROLE_HOME = {
  admin: '/admin', client: '/client', collecteur: '/collecteur',
  controlleur: '/controleur', service_trie: '/tri', partenaire: '/partenaire',
}
export const ROLE_LABEL = {
  admin: 'Administrateur', client: 'Client', collecteur: 'Collecteur',
  controlleur: 'Contrôleur', service_trie: 'Service de tri', partenaire: 'Partenaire',
}
export const ROLE_ICON = {
  admin: 'shield', client: 'user', collecteur: 'truck', controlleur: 'alert', service_trie: 'building', partenaire: 'cart',
}

/** Menus de chaque espace (titres de section, pages, pastille de comptage). */
export const NAV = {
  admin: [
    { titre: 'Pilotage', items: [
      { to: '/admin', label: 'Tableau de bord', icon: 'grid' },
      { to: '/admin/planification', label: 'Planification', icon: 'calendar' },
      { to: '/admin/tracabilite', label: 'Traçabilité', icon: 'route' },
      { to: '/admin/statistiques', label: 'Statistiques', icon: 'chart' },
      { to: '/admin/centre-tri', label: 'Centre de tri', icon: 'building' },
    ] },
    { titre: 'Gestion', items: [
      { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'users' },
      { to: '/admin/quartiers', label: 'Quartiers', icon: 'building' },
      { to: '/admin/vehicules', label: 'Véhicules', icon: 'truck' },
      { to: '/admin/reclamations', label: 'Réclamations', icon: 'message', badge: 'reclamations' },
      { to: '/admin/paiements', label: 'Paiements', icon: 'receipt' },
    ] },
  ],
  client: [
    { titre: 'Mon espace', items: [
      { to: '/client', label: 'Tableau de bord', icon: 'grid' },
      { to: '/client/calendrier', label: 'Calendrier', icon: 'calendar' },
      { to: '/client/paiements', label: 'Paiements', icon: 'receipt' },
      { to: '/client/declarations', label: 'Mes déclarations', icon: 'recycle' },
    ] },
    { titre: 'Aide et avis', items: [
      { to: '/client/signalements', label: 'Signalements', icon: 'alert' },
      { to: '/client/reclamations', label: 'Réclamations', icon: 'message' },
      { to: '/client/evaluations', label: 'Évaluations', icon: 'star' },
      { to: '/client/profil', label: 'Mon profil', icon: 'user' },
    ] },
  ],
  collecteur: [
    { titre: 'Mon travail', items: [
      { to: '/collecteur', label: 'Tableau de bord', icon: 'grid' },
      { to: '/collecteur/collectes', label: 'Mes collectes', icon: 'truck' },
      { to: '/collecteur/evaluations', label: 'Mes évaluations', icon: 'star' },
    ] },
    { titre: 'Compte', items: [{ to: '/collecteur/profil', label: 'Mon profil', icon: 'user' }] },
  ],
  controlleur: [
    { titre: 'Contrôle', items: [
      { to: '/controleur', label: 'Signalements', icon: 'alert', badge: 'signalements' },
      { to: '/controleur/historique', label: 'Historique', icon: 'history' },
    ] },
    { titre: 'Compte', items: [{ to: '/controleur/profil', label: 'Mon profil', icon: 'user' }] },
  ],
  service_trie: [
    { titre: 'Centre de tri', items: [
      { to: '/tri', label: 'Réceptions', icon: 'truck', badge: 'receptions' },
      { to: '/tri/declares', label: 'Déchets déclarés', icon: 'recycle', badge: 'declares' },
      { to: '/tri/controle', label: 'Contrôle et destination', icon: 'scale' },
      { to: '/tri/stock', label: 'Stock', icon: 'box' },
    ] },
    { titre: 'Ventes', items: [
      { to: '/tri/transactions', label: 'Transactions', icon: 'store', badge: 'transactions' },
      { to: '/tri/profil', label: 'Mon profil', icon: 'user' },
    ] },
  ],
  partenaire: [
    { titre: 'Achats', items: [
      { to: '/partenaire', label: 'Déchets disponibles', icon: 'box' },
      { to: '/partenaire/achat', label: 'Faire un achat', icon: 'cart' },
      { to: '/partenaire/transactions', label: 'Mes transactions', icon: 'history' },
    ] },
    { titre: 'Compte', items: [{ to: '/partenaire/profil', label: 'Mon profil', icon: 'user' }] },
  ],
}
