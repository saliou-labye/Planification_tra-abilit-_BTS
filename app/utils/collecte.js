export const ETAPES = ['Planifiée', 'En cours', 'Effectuée', 'Réceptionnée']

/**
 * Étapes d'une collecte pour la frise de suivi.
 * mode « etat »   : l'étape orange est l'état actuel (administrateur, client).
 * mode « action » : l'étape orange est la prochaine action à faire (collecteur).
 */
export const etapesCollecte = (c, { mode = 'etat' } = {}) => {
  if (!c) return []
  const trace = (s) => (c.suivis || []).find((x) => x.statut === s)
  const qui = (s) => (trace(s)?.utilisateur ? nomCourt(trace(s).utilisateur) : null)
  const idx = ETAPES.indexOf(c.statut_collec)
  const collecteur = nomCourt(c.collecteur?.utilisateur)

  const sous = {
    'Planifiée': `Par ${qui('Planifiée') || 'l’agence'}${trace('Planifiée') ? ' · ' + fmtJourLong(trace('Planifiée').date_action) : ''}`,
    'En cours': trace('En cours') ? `${collecteur} a démarré · ${fmtJourLong(trace('En cours').date_action)}` : 'Quand le collecteur démarre',
    'Effectuée': c.date_effect ? `Date effective ${fmtJourLong(c.date_effect)}` : 'La date effective sera enregistrée',
    'Réceptionnée': trace('Réceptionnée') ? `Par ${qui('Réceptionnée') || 'le service de tri'}` : 'Par le service de tri',
  }

  return ETAPES.map((titre, i) => {
    let etat = 'todo'
    if (c.statut_collec === 'Annulée') etat = i === 0 ? 'done' : 'todo'
    else if (i < idx) etat = 'done'
    else if (i === idx) etat = idx === 3 || i === 0 ? 'done' : mode === 'etat' ? 'now' : 'done'
    else if (mode === 'action' && i === idx + 1) etat = 'now'
    return { titre, sous: sous[titre], etat }
  })
}

/** « TG-4821-BJ » → { pays: 'TG', numero: '4821 BJ' } */
export const plaque = (immat) => {
  const p = String(immat || '').split('-')
  return { pays: p[0] || 'TG', numero: p.slice(1).join(' ') }
}
