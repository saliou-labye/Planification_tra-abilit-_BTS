<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [me, collectes] = await Promise.all([api('/me'), api('/collectes')])
  return { quartier: me.quartier, collectes }
})
const onglet = ref('toutes')
const recherche = ref('')
const choisie = ref(null)
const detail = ref(null)

const avenir = (c) => ['Planifiée', 'En cours'].includes(c.statut_collec)
const liste = computed(() => (data.value?.collectes || []).filter((c) => (onglet.value === 'toutes' || (onglet.value === 'avenir') === avenir(c))
  && (!recherche.value || `${c.id_collect} ${fmtJour(c.date_prevue)}`.toLowerCase().includes(recherche.value.toLowerCase()))).sort((a, b) => b.date_prevue.localeCompare(a.date_prevue)))
const onglets = computed(() => [{ key: 'avenir', label: 'À venir', count: (data.value?.collectes || []).filter(avenir).length }, { key: 'passees', label: 'Passées', count: (data.value?.collectes || []).filter((c) => !avenir(c)).length }, { key: 'toutes', label: 'Toutes', count: (data.value?.collectes || []).length }])
const choisir = async (c) => { choisie.value = c.id_collect; try { detail.value = await api(`/collectes/${c.id_collect}`) } catch { detail.value = null } }
watch(data, (d) => { if (d && !choisie.value) { const c = d.collectes.find((x) => x.statut_collec === 'En cours') || d.collectes.find((x) => estAujourdhui(x.date_prevue)) || d.collectes[0]; if (c) choisir(c) } })
const courante = computed(() => data.value?.collectes.find((c) => c.id_collect === choisie.value))
const action = computed(() => (courante.value?.statut_collec === 'Planifiée' ? 'demarrer' : 'confirmer'))
const agir = async () => {
  const ok = await run(() => api(`/collectes/${courante.value.id_collect}/${action.value}`, { method: 'PATCH' }), action.value === 'demarrer' ? 'Collecte démarrée.' : 'Collecte confirmée.')
  if (ok) { reload(); choisir(courante.value) }
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Mon travail</span><h1>Mes collectes</h1></div>
    <div class="acts"><span class="inp" style="width: 250px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Numéro, date…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(290px, 1fr)">
      <div class="card">
        <div class="row wrap"><div><h2>Toutes mes collectes</h2><p class="muted">Quartier d’affectation : {{ data.quartier?.nom_quart || '—' }}</p></div><span class="right"><UiTabs v-model="onglet" :items="onglets" /></span></div>
        <div class="tw"><table class="tbl"><thead><tr><th>N°</th><th>Date prévue</th><th>Véhicule</th><th>Date effective</th><th>Statut</th></tr></thead><tbody>
          <tr v-for="c in liste" :key="c.id_collect" class="click" :class="{ sel: choisie === c.id_collect }" @click="choisir(c)">
            <td class="num">{{ c.id_collect }}</td><td><span class="row"><UiTruck :statut="c.statut_collec" :width="36" />{{ fmtJour(c.date_prevue) }}</span></td><td><UiPlaque :immat="c.vehicule?.immatriculation" /></td>
            <td>{{ c.date_effect ? fmtJour(c.date_effect) : '—' }}</td><td><UiBadge :status="c.statut_collec" /></td></tr>
        </tbody></table></div>
        <p v-if="!liste.length" class="empty">Aucune collecte.</p>
      </div>

      <div v-if="courante" class="card">
        <div class="row"><div><span class="eyebrow">{{ estAujourdhui(courante.date_prevue) ? 'Aujourd’hui · ' : '' }}{{ fmtJourLong(courante.date_prevue).toUpperCase() }}</span><h2>Collecte n° {{ courante.id_collect }}</h2></div><UiBadge class="right" :status="courante.statut_collec" /></div>
        <UiTournee :quartier="courante.quartier?.nom_quart" :min-height="140" />
        <UiSteps v-if="detail" :steps="etapesCollecte(detail, { mode: 'action' })" />
        <div class="row"><UiIcon name="truck" :size="15" /><span class="muted">Véhicule</span><span class="right"><UiPlaque :immat="courante.vehicule?.immatriculation" /></span></div>
        <div class="row"><UiIcon name="building" :size="15" /><span class="muted">Quartier</span><b class="right">{{ courante.quartier?.nom_quart }}</b></div>
        <template v-if="['Planifiée', 'En cours'].includes(courante.statut_collec)">
          <div class="alert vert" style="margin-top: auto"><UiIcon name="clock" :size="16" />La date effective s’enregistre toute seule quand vous confirmez.</div>
          <button class="btn p block lg" :disabled="busy || (courante.statut_collec === 'Planifiée' && !estAujourdhui(courante.date_prevue))" @click="agir"><UiIcon name="check" :size="16" />{{ action === 'demarrer' ? 'Démarrer la collecte' : 'Confirmer : collecte effectuée' }}</button>
          <p v-if="courante.statut_collec === 'Planifiée' && !estAujourdhui(courante.date_prevue)" class="muted center">Vous pourrez démarrer cette collecte le jour prévu.</p>
        </template>
      </div>
    </div>
  </UiState>
</template>
