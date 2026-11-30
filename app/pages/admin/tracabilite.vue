<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const { data, loading, error, reload } = useLoad(async () => {
  const [collectes, dechets] = await Promise.all([api('/collectes'), api('/dechets')])
  return { collectes, dechets }
})
const jour = ref(aujourdhui())
const recherche = ref('')
const choisie = ref(null)
const detail = ref(null)
const dechetId = ref('')
const imprimer = () => window.print()

const liste = computed(() => (data.value?.collectes || []).filter((c) => isoDate(c.date_prevue) === jour.value && (!recherche.value || `${c.id_collect} ${c.quartier?.nom_quart}`.toLowerCase().includes(recherche.value.toLowerCase()))))
const choisir = async (id) => {
  choisie.value = id
  try { detail.value = await api(`/collectes/${id}`) } catch { detail.value = null }
}
watch(data, (d) => {
  if (!d) return
  const voulue = Number(route.query.collecte)
  const c = d.collectes.find((x) => x.id_collect === voulue)
  if (c) jour.value = isoDate(c.date_prevue)
  const cible = c || d.collectes.find((x) => isoDate(x.date_prevue) === jour.value)
  if (cible) choisir(cible.id_collect)
  const premier = d.dechets.find((x) => x.statut_vente === 'Vendu') || d.dechets[0]
  if (premier) dechetId.value = premier.id_dechet
})

const stations = computed(() => {
  const c = detail.value
  if (!c) return []
  const e = etapesCollecte(c)
  return [
    { icon: 'pin', titre: 'Quartier', sous: c.quartier?.nom_quart, etat: 'done' },
    { icon: 'calendar', titre: 'Planifiée', sous: e[0].sous.replace(/ ·.*/, ''), etat: e[0].etat },
    { icon: 'truck', titre: 'En cours', sous: c.suivis?.find((s) => s.statut === 'En cours') ? `${nomCourt(c.collecteur?.utilisateur)} démarre` : '—', etat: e[1].etat },
    { icon: 'check', titre: 'Effectuée', sous: c.date_effect ? fmtJour(c.date_effect) : '—', etat: e[2].etat },
    { icon: 'building', titre: 'Réceptionnée', sous: c.service_trie ? `Par ${nomCourt(c.service_trie.utilisateur)}` : '—', etat: e[3].etat },
  ]
})
const moyenne = computed(() => { const l = detail.value?.evaluations || []; return l.length ? l.reduce((s, e) => s + e.note_obte, 0) / l.length : 0 })
const dechet = computed(() => (data.value?.dechets || []).find((d) => d.id_dechet === Number(dechetId.value)))
const chaine = computed(() => {
  const d = dechet.value
  if (!d) return []
  const vendu = d.statut_vente === 'Vendu'
  return [
    { icon: 'recycle', titre: 'Déclaré', l1: `${nomCourt(d.client?.utilisateur)} · ${d.client?.quartiers?.[0]?.nom_quart || ''}`, l2: `${fmtKg(d.poid_estime)} estimés · ${fmtJour(d.date_declaration)}`, fait: true },
    { icon: 'scale', titre: d.statut_vente === 'Refusé' ? 'Refusé' : 'Acheté', l1: d.id_servicet ? `Pesé par ${nomCourt(d.service_trie?.utilisateur)}` : 'Pas encore pesé', l2: d.poids_reel ? `${fmtKg(d.poids_reel)} réels · ${fmtJour(d.date_pesee)}` : '', fait: !!d.poids_reel },
    { icon: 'store', titre: d.destination === 'Fumier' ? 'Fumier' : 'Vente à un partenaire', l1: d.destination ? 'Destination choisie' : 'Destination à choisir', l2: d.destination === 'Vente' ? `Rejoint le stock de ${d.type_dechet.toLowerCase()}` : d.destination === 'Fumier' ? 'Transformé pour l’agriculture' : '', fait: !!d.destination },
    { icon: 'wallet', titre: 'Vendu', l1: vendu ? nomComplet(d.transaction?.partenaire?.utilisateur) : 'Pas encore vendu', l2: vendu ? `${fmtKg(d.poids_reel)}, ${fmtMoney(d.transaction?.montant_payer)} · ${fmtJour(d.transaction?.date_traitement)}` : '', fait: vendu },
  ]
})
</script>

<template>
  <PageHead eyebrow="Pilotage" title="Traçabilité"><button class="btn noprint" @click="imprimer"><UiIcon name="printer" :size="16" />Imprimer</button></PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-side" style="grid-template-columns: 300px minmax(0, 1fr)">
      <div class="card noprint">
        <span class="inp"><UiIcon name="search" :size="15" /><input v-model="recherche" placeholder="N° de collecte, quartier…" /></span>
        <div class="row between"><input v-model="jour" type="date" style="height: 36px; width: 150px" /><span class="muted">{{ liste.length }} collectes</span></div>
        <button v-for="c in liste" :key="c.id_collect" type="button" class="opt" :class="{ on: choisie === c.id_collect }" @click="choisir(c.id_collect)">
          <UiTruck :statut="c.statut_collec" :width="38" :tricycle="c.vehicule?.type_vehicule === 'Tricycle'" />
          <div><b>N° {{ c.id_collect }} · {{ c.quartier?.nom_quart }}</b><p class="muted">{{ nomCourt(c.collecteur?.utilisateur) }} · {{ c.statut_collec.toLowerCase() }}</p></div>
        </button>
        <p v-if="!liste.length" class="empty">Aucune collecte ce jour-là.</p>
      </div>

      <div v-if="detail" class="col" style="gap: 16px">
        <div class="card">
          <div class="row"><div><span class="eyebrow">Historique complet</span><h2>Collecte n° {{ detail.id_collect }} · {{ detail.quartier?.nom_quart }}</h2></div><div class="right"><UiBadge :status="detail.statut_collec" /></div></div>
          <div class="card sapin" style="padding: 22px 12px">
            <div class="row" style="align-items: flex-start; justify-content: space-between; gap: 4px">
              <div v-for="s in stations" :key="s.titre" style="text-align: center; flex: 1; min-width: 0">
                <span class="wi" :style="{ width: '38px', height: '38px', borderRadius: '50%', background: s.etat === 'done' ? 'var(--tendre)' : s.etat === 'now' ? 'var(--orange)' : '#35523f', color: s.etat === 'done' ? 'var(--sapin)' : '#fff', margin: '0 auto' }"><UiIcon :name="s.icon" :size="17" /></span>
                <b style="display: block; margin-top: 6px; font-size: 13px">{{ s.titre }}</b><small style="color: #b9cdbd">{{ s.sous }}</small>
              </div>
            </div>
          </div>
          <div class="grid g3">
            <div class="suivi"><span class="eyebrow">Quartier</span><b>{{ detail.quartier?.nom_quart }}</b></div>
            <div class="suivi"><span class="eyebrow">Date prévue</span><b>{{ fmtJourLong(detail.date_prevue) }}</b></div>
            <div class="suivi"><span class="eyebrow">Collecteur</span><b>{{ nomCourt(detail.collecteur?.utilisateur) }}</b></div>
            <div class="suivi"><span class="eyebrow">Véhicule</span><UiPlaque :immat="detail.vehicule?.immatriculation" /><p class="muted">{{ detail.vehicule?.type_vehicule }}</p></div>
            <div class="suivi"><span class="eyebrow">Date effective</span><b>{{ detail.date_effect ? fmtJourLong(detail.date_effect) : '—' }}</b></div>
            <div class="suivi"><span class="eyebrow">Réception</span><b>{{ detail.service_trie ? nomCourt(detail.service_trie.utilisateur) : '—' }}</b><p class="muted">Service de tri</p></div>
          </div>
          <div class="grid g2">
            <div class="chip" style="padding: 12px 14px; border-radius: 14px"><UiIcon name="star" :size="16" /><b>{{ detail.evaluations?.length || 0 }} évaluations</b><span class="muted">note moyenne {{ fmtNum(moyenne, 1) }} sur 5</span></div>
            <div class="chip" style="padding: 12px 14px; border-radius: 14px"><UiIcon name="message" :size="16" /><b>{{ detail.reclamations?.length ? detail.reclamations.length + ' réclamation(s)' : 'Aucune réclamation' }}</b><span class="muted">sur cette collecte</span></div>
          </div>
        </div>

        <div class="card">
          <div class="row wrap"><div><h2>Chaîne d’un déchet trié</h2><p class="muted">Du client au partenaire, chaque étape garde qui, quand et combien.</p></div>
            <select v-model="dechetId" class="right noprint" style="width: 240px; height: 40px"><option v-for="d in data.dechets" :key="d.id_dechet" :value="d.id_dechet">{{ d.type_dechet }} · {{ nomCourt(d.client?.utilisateur) }} · {{ fmtKg(d.poid_estime) }}</option></select></div>
          <div class="grid g4">
            <div v-for="s in chaine" :key="s.titre" class="suivi" :style="{ opacity: s.fait ? 1 : .55 }">
              <span class="wi" style="background: var(--vert-doux); color: var(--vert)"><UiIcon :name="s.icon" :size="15" /></span>
              <b style="display: block; margin-top: 8px">{{ s.titre }}</b><p>{{ s.l1 }}</p><p class="muted">{{ s.l2 }}</p>
            </div>
          </div>
          <p v-if="!chaine.length" class="empty">Aucun déchet déclaré pour le moment.</p>
        </div>
      </div>
      <div v-else class="card"><p class="empty">Choisissez une collecte dans la liste.</p></div>
    </div>
  </UiState>
</template>
