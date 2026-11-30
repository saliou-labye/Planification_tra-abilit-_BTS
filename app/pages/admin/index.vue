<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user } = useAuth()
const { data, loading, error, reload } = useLoad(async () => {
  const [dash, collectes] = await Promise.all([api('/dashboard'), api('/collectes')])
  return { dash, collectes }
})
const onglet = ref('toutes')
const recherche = ref('')
const choisie = ref(null)
const detail = ref(null)

const duJour = computed(() => (data.value?.collectes || []).filter((c) => estAujourdhui(c.date_prevue)))
const filtrees = computed(() => duJour.value.filter((c) => {
  if (onglet.value === 'cours' && c.statut_collec !== 'En cours') return false
  if (onglet.value === 'prevues' && c.statut_collec !== 'Planifiée') return false
  const t = recherche.value.toLowerCase()
  return !t || `${c.id_collect} ${c.quartier?.nom_quart} ${nomComplet(c.collecteur?.utilisateur)} ${c.vehicule?.immatriculation}`.toLowerCase().includes(t)
}))
const onglets = computed(() => [
  { key: 'toutes', label: 'Toutes', count: duJour.value.length },
  { key: 'cours', label: 'En cours', count: duJour.value.filter((c) => c.statut_collec === 'En cours').length },
  { key: 'prevues', label: 'Prévues', count: duJour.value.filter((c) => c.statut_collec === 'Planifiée').length },
])
const parStatut = computed(() => STATUTS_COLLECTE.map((s) => ({ s, n: data.value?.dash.collectes_jour.par_statut[s] || 0 })))
const couleurs = { 'Réceptionnée': '#6B4FD0', 'Effectuée': '#147A46', 'En cours': '#EA7A1A', 'Planifiée': '#FFD449', 'Annulée': '#D64545' }

const choisir = async (id) => {
  choisie.value = id
  try { detail.value = await api(`/collectes/${id}`) } catch { detail.value = null }
}
watch(data, (d) => {
  if (d && !choisie.value) {
    const c = duJour.value.find((x) => x.statut_collec === 'En cours') || duJour.value[0]
    if (c) choisir(c.id_collect)
  }
})
const categories = computed(() => Object.entries(data.value?.dash.tries.par_categorie || {}).map(([type, kg]) => ({ label: type, type, value: Number(kg), color: WASTE[type]?.color })))
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">{{ fmtEntete(new Date()) }}</span><h1>Bonjour, {{ user?.prenom_utilisateur }}</h1></div>
    <div class="acts">
      <span class="inp" style="width: 280px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Collecte, client, véhicule…" /></span>
      <NuxtLink to="/admin/planification?nouvelle=1" class="btn p lg"><UiIcon name="plus" :size="16" />Nouvelle collecte</NuxtLink>
    </div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat jaune">
        <div class="row"><span class="ic"><UiIcon name="truck" :size="18" /></span><b>Collectes du jour</b><NuxtLink to="/admin/planification" class="right"><UiIcon name="arrowU" :size="16" /></NuxtLink></div>
        <div class="big">{{ data.dash.collectes_jour.total }} <small style="color: var(--sapin)">collectes prévues</small></div>
        <div class="progress"><i v-for="p in parStatut" :key="p.s" :style="{ width: (data.dash.collectes_jour.total ? p.n * 100 / data.dash.collectes_jour.total : 0) + '%', background: couleurs[p.s] }" /></div>
        <div class="legend"><span v-for="p in parStatut.filter((x) => x.n)" :key="p.s" style="color: var(--sapin)"><i :style="{ background: couleurs[p.s] }" />{{ p.n }} {{ p.s.toLowerCase() }}</span></div>
      </div>
      <div class="stat">
        <div class="row"><span class="ic"><UiIcon name="receipt" :size="18" /></span><b>Factures payées</b><NuxtLink to="/admin/paiements" class="right"><UiIcon name="arrowU" :size="16" /></NuxtLink></div>
        <div class="big">{{ data.dash.factures.taux }} %</div>
        <div class="progress"><i :style="{ width: data.dash.factures.taux + '%' }" /></div>
        <p class="muted"><b style="color: var(--encre)">{{ fmtNum(data.dash.factures.payes, 0) }} clients sur {{ fmtNum(data.dash.factures.clients, 0) }}</b> en {{ moisNom(data.dash.mois) }}</p>
        <p class="muted">{{ fmtMoney(data.dash.factures.encaisse) }} encaissés</p>
      </div>
      <div class="stat">
        <p class="muted"><b style="color: var(--encre)">Triés au centre en {{ moisNom(data.dash.mois) }}</b></p>
        <div class="row"><div class="big">{{ fmtNum(data.dash.tries.kg / 1000, 1) }} t</div><span v-if="data.dash.tries.variation != null" class="badge b-vert"><UiIcon name="trend" :size="12" />{{ data.dash.tries.variation > 0 ? '+' : '' }}{{ data.dash.tries.variation }} %</span></div>
        <UiLolli :items="categories" :format="(v) => fmtNum(v / 1000, 1) + ' t'" :height="120" />
      </div>
      <div class="stat">
        <p class="muted"><b style="color: var(--encre)">Note des collectes</b></p>
        <div class="big">{{ fmtNum(data.dash.note.moyenne, 1) }} <small>/ 5</small></div>
        <UiStars :model-value="data.dash.note.moyenne" :size="18" />
        <p class="muted">{{ data.dash.note.avis }} avis ce mois</p>
      </div>
    </div>

    <div class="grid g-main">
      <div class="card">
        <div class="row wrap"><h2>Collectes d’aujourd’hui</h2><UiTabs v-model="onglet" :items="onglets" /><NuxtLink to="/admin/planification" class="right" style="color: var(--vert); font-weight: 800">Voir le planning →</NuxtLink></div>
        <div class="tw"><table class="tbl">
          <thead><tr><th>N°</th><th>Quartier</th><th>Collecteur</th><th>Véhicule</th><th>Statut</th><th /></tr></thead>
          <tbody>
            <tr v-for="c in filtrees.slice(0, 8)" :key="c.id_collect" class="click" :class="{ sel: choisie === c.id_collect }" @click="choisir(c.id_collect)">
              <td class="num">{{ c.id_collect }}</td><td class="strong">{{ c.quartier?.nom_quart }}</td>
              <td><span class="row"><UiAv :user="c.collecteur?.utilisateur" :size="26" />{{ nomCourt(c.collecteur?.utilisateur) }}</span></td>
              <td><UiPlaque :immat="c.vehicule?.immatriculation" /></td><td><UiBadge :status="c.statut_collec" /></td><td><UiIcon name="chevR" :size="16" /></td>
            </tr>
          </tbody></table></div>
        <div v-if="!filtrees.length" class="empty">Aucune collecte prévue aujourd’hui.</div>
        <div class="row between muted"><span>{{ Math.min(8, filtrees.length) }} collectes sur {{ filtrees.length }} affichées</span><NuxtLink to="/admin/planification" style="color: var(--vert); font-weight: 800">Voir les {{ duJour.length }} collectes</NuxtLink></div>
      </div>

      <div class="col" style="gap: 16px">
        <div class="card">
          <div class="row"><h3>À traiter</h3><span class="muted right">Aujourd’hui</span></div>
          <NuxtLink to="/admin/paiements" class="row"><span class="wi" style="background: var(--jaune); color: var(--sapin); width: 38px; height: 38px"><UiIcon name="receipt" :size="18" /></span><div class="grow"><b>Paiements à confirmer</b><p class="muted">Mobile Money à vérifier</p></div><b>{{ data.dash.a_traiter.paiements.n }}</b><UiIcon name="chevR" :size="15" /></NuxtLink>
          <NuxtLink to="/admin/reclamations" class="row"><span class="wi" style="background: var(--orange-doux); color: var(--orange); width: 38px; height: 38px"><UiIcon name="message" :size="18" /></span><div class="grow"><b>Réclamations ouvertes</b><p class="muted">{{ data.dash.a_traiter.reclamations.sans_reponse }} sans réponse depuis 48 h</p></div><b>{{ data.dash.a_traiter.reclamations.n }}</b><UiIcon name="chevR" :size="15" /></NuxtLink>
          <NuxtLink to="/admin/paiements" class="row"><span class="wi" style="background: var(--jaune-doux); color: #8a6a00; width: 38px; height: 38px"><UiIcon name="users" :size="18" /></span><div class="grow"><b>Clients non à jour</b><p class="muted">{{ moisLabel(data.dash.mois).split(' ')[0] }} non confirmé</p></div><b>{{ data.dash.a_traiter.non_a_jour }}</b><UiIcon name="chevR" :size="15" /></NuxtLink>
          <NuxtLink to="/admin/planification" class="row"><span class="wi" style="background: var(--rouge-doux); color: var(--rouge); width: 38px; height: 38px"><UiIcon name="calendar" :size="18" /></span><div class="grow"><b>Collecte annulée</b><p class="muted">{{ data.dash.a_traiter.annulee.quartier ? data.dash.a_traiter.annulee.quartier + ' · à replanifier' : 'Aucune aujourd’hui' }}</p></div><b>{{ data.dash.a_traiter.annulee.n }}</b><UiIcon name="chevR" :size="15" /></NuxtLink>
        </div>
        <div v-if="detail" class="card sapin">
          <div class="row"><span class="eyebrow" style="color: #b9cdbd">Traçabilité</span><NuxtLink :to="`/admin/tracabilite?collecte=${detail.id_collect}`" class="btn sm ghost right">Collecte n° {{ detail.id_collect }}</NuxtLink></div>
          <div class="row"><span class="wi" style="background: rgba(255,255,255,.12); width: 38px; height: 38px"><UiIcon name="truck" :size="18" /></span><div><b>{{ detail.quartier?.nom_quart }} · {{ nomCourt(detail.collecteur?.utilisateur) }}</b><p class="small" style="color: #b9cdbd">{{ detail.vehicule?.type_vehicule }} {{ plaque(detail.vehicule?.immatriculation).pays }} {{ plaque(detail.vehicule?.immatriculation).numero }}</p></div></div>
          <div class="trace-dark"><UiSteps :steps="etapesCollecte(detail)" /></div>
        </div>
      </div>
    </div>
  </UiState>
</template>

<style scoped>
.trace-dark :deep(.st b) { color: #fff; } .trace-dark :deep(.st small) { color: #b9cdbd; } .trace-dark :deep(.st .dot) { background: transparent; border-color: #4f6f5b; }
.trace-dark :deep(.st.done .dot) { background: var(--tendre); border-color: var(--tendre); color: var(--sapin); } .trace-dark :deep(.st::before) { background: #3d5a49; }
</style>
