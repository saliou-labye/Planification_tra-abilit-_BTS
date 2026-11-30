/* ---------- Dates ---------- */
export const parseDate = (d) => {
  if (!d) return null
  if (d instanceof Date) return d
  const s = String(d)
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s.replace(' ', 'T'))
}
export const isoDate = (d) => {
  const x = parseDate(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
export const aujourdhui = () => isoDate(new Date())
export const estAujourdhui = (d) => !!d && isoDate(d) === aujourdhui()
export const ajouterJours = (d, n) => { const x = new Date(parseDate(d)); x.setDate(x.getDate() + n); return x }
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1)
/** « mer. 18 nov. » */
export const fmtJour = (d) => (d ? parseDate(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : '—')
/** « Aujourd'hui » ou « mer. 18 nov. » */
export const fmtRelatif = (d) => (!d ? '—' : estAujourdhui(d) ? 'Aujourd’hui' : fmtJour(d))
/** « mercredi 18 novembre » */
export const fmtJourLong = (d) => (d ? parseDate(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '—')
/** « LUNDI 16 NOVEMBRE 2026 » */
export const fmtEntete = (d) => parseDate(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()
export const fmtDate = (d) => (d ? parseDate(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const fmtDateCourte = (d) => (d ? parseDate(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—')
export const fmtDateHeure = (d) => (d ? parseDate(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
export const fmtMoisAnnee = (d) => (d ? maj(parseDate(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })) : '—')
export const moisCle = (d = new Date()) => { const x = parseDate(d); return `${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}` }
export const moisLabel = (cle) => { const [m, a] = cle.split('/'); return maj(new Date(+a, +m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })) }
export const moisNom = (cle) => moisLabel(cle).split(' ')[0].toLowerCase()
export const memeMois = (d, cle) => !!d && moisCle(d) === cle
export const lundi = (d) => { const x = new Date(parseDate(d)); const j = (x.getDay() + 6) % 7; x.setDate(x.getDate() - j); x.setHours(0, 0, 0, 0); return x }

/* ---------- Nombres ---------- */
export const fmtNum = (n, max = 1) => (n == null || n === '' ? '—' : Number(n).toLocaleString('fr-FR', { maximumFractionDigits: max }))
export const fmtMoney = (n) => (n == null ? '—' : `${Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} FCFA`)
export const fmtKg = (n) => (n == null ? '—' : `${fmtNum(n, 1)} kg`)
export const fmtTonnes = (kg) => `${fmtNum(Number(kg || 0) / 1000, 2)} t`

/* ---------- Personnes ---------- */
export const nomComplet = (u) => (u ? `${u.prenom_utilisateur || ''} ${u.nom_utilisateur || ''}`.trim() : '—')
/** « Ama K. » */
export const nomCourt = (u) => (u ? `${u.prenom_utilisateur || ''} ${(u.nom_utilisateur || '').charAt(0)}.`.trim() : '—')
export const initiales = (u) => (u ? `${(u.prenom_utilisateur || '?').charAt(0)}${(u.nom_utilisateur || '').charAt(0)}`.toUpperCase() : '?')
const TEINTES = ['#FBE7C6', '#DDE7FA', '#E4F1DF', '#F3DDF0', '#FADCD5', '#D8EFEA']
export const teinte = (u) => TEINTES[(((u?.id_utilisateur ?? 0) + (u?.nom_utilisateur || '').length) % TEINTES.length)]

/* ---------- Statuts, couleurs, catégories ---------- */
export const STATUT_STYLE = {
  'Planifiée': 'b-jaune', 'En cours': 'b-orange', 'Effectuée': 'b-vert', 'Réceptionnée': 'b-violet', 'Annulée': 'b-rouge',
  'Ouverte': 'b-jaune', 'En traitement': 'b-orange', 'Clôturée': 'b-violet',
  'Signalé': 'b-jaune', 'En vérification': 'b-orange', 'Confirmé': 'b-rouge', 'Rejeté': 'b-gris', 'Résolu': 'b-vert',
  'En attente': 'b-jaune', 'Payé': 'b-vert', 'Échoué': 'b-rouge', 'À payer': 'b-gris',
  'Déclaré': 'b-jaune', 'Acheté': 'b-vert', 'Refusé': 'b-rouge', 'Vendu': 'b-violet', 'Transformé': 'b-vert',
  'À valider': 'b-jaune', 'Validée': 'b-vert', 'Refusée': 'b-rouge', 'Actif': 'b-vert', 'Inactif': 'b-gris',
}
export const TRUCK_COLOR = { 'Planifiée': '#FFD449', 'En cours': '#EA7A1A', 'Effectuée': '#147A46', 'Réceptionnée': '#6B4FD0', 'Annulée': '#D64545' }
export const STATUTS_COLLECTE = ['Planifiée', 'En cours', 'Effectuée', 'Réceptionnée', 'Annulée']
export const WASTE = {
  'Plastique': { color: '#E8A317', icon: 'bottle', soft: '#FBEFD2' },
  'Papier et carton': { color: '#3B6FD8', icon: 'box', soft: '#E4ECFB' },
  'Verre': { color: '#14A38B', icon: 'glass', soft: '#D8EFEA' },
  'Métal': { color: '#7B858C', icon: 'can', soft: '#E7EAEC' },
  'Organique': { color: '#8A5A3C', icon: 'leaf', soft: '#EFE3DA' },
}
export const ANOMALIES = [
  { nom: 'Dépôt sauvage', icon: 'trash' }, { nom: 'Caniveau bouché', icon: 'alert' }, { nom: 'Voie dégradée', icon: 'route' },
  { nom: 'Bac public qui déborde', icon: 'trash' }, { nom: 'Autre', icon: 'dots' },
]
export const anomalieIcon = (t) => ANOMALIES.find((a) => a.nom === t)?.icon || 'alert'
export const OPERATEURS = ['Flooz', 'Mixx by Yas']

/* ---------- Export CSV ---------- */
export const telechargerCsv = (nom, lignes) => {
  const csv = lignes.map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  a.download = nom
  a.click()
  URL.revokeObjectURL(a.href)
}

/** Titre court d'une réclamation : première phrase du message. */
export const titreReclamation = (r) => {
  const t = String(r?.description || '').trim()
  const s = t.split(/[.!?\n]/)[0]
  return s.length > 60 ? `${s.slice(0, 57).trim()}…` : s
}
