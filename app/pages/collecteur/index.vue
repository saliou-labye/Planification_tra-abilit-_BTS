<script setup>
definePageMeta({ layout: 'dashboard', title: 'Ma journée' })
const api = useApi()
const { user } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({ collectes: await api('/collectes'), eva: await api('/evaluations') }))

const aVenir = computed(() => (data.value?.collectes || []).filter((c) => ['Planifiée', 'En cours'].includes(c.statut_collec)))
const du_jour = computed(() => aVenir.value.find((c) => c.statut_collec === 'En cours') || aVenir.value.find((c) => jour(c.date_prevue) === today()))

const agir = async (c, action, msg) => {
  const ok = await run(() => api(`/collectes/${c.id_collect}/${action}`, { method: 'PATCH' }), msg)
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <p>Bonjour, <b>{{ user?.prenom_utilisateur }}</b></p>
    <div class="grid g-main">
      <div class="card sapin">
        <p class="muted">COLLECTE DU JOUR</p>
        <template v-if="du_jour">
          <h2 class="big" style="color: #fff">Collecte n° {{ du_jour.id_collect }}</h2>
          <div class="row">
            <UiBadge :status="du_jour.statut_collec" />
            <span>{{ du_jour.quartier?.nom_quart }}</span>
            <span class="muted">· {{ du_jour.vehicule?.immatriculation }} {{ du_jour.vehicule?.type_vehicule }}</span>
          </div>
          <button v-if="du_jour.statut_collec === 'Planifiée'" class="btn y" :disabled="busy" @click="agir(du_jour, 'demarrer', 'Collecte démarrée.')">Démarrer la collecte</button>
          <button v-else class="btn y" :disabled="busy" @click="agir(du_jour, 'confirmer', 'Collecte confirmée.')">Confirmer : collecte effectuée</button>
        </template>
        <h2 v-else style="color: #fff">Aucune collecte aujourd’hui</h2>
      </div>
      <div class="stack">
        <UiStat label="Collectes à venir" :value="aVenir.length" />
        <UiStat label="Ma note moyenne" :value="data.eva.moyenne ? data.eva.moyenne + ' / 5' : '—'" :hint="`${data.eva.evaluations.length} avis`" />
      </div>
    </div>
    <UiCard title="Prochaines collectes">
      <UiTable :columns="[{ key: 'date_prevue', label: 'Date' }, { key: 'quartier', label: 'Quartier' }, { key: 'vehicule', label: 'Véhicule' }, { key: 'statut_collec', label: 'Statut' }]" :rows="aVenir" empty="Rien de prévu.">
        <template #cell-date_prevue="{ value }">{{ fmtDateLong(value) }}</template>
        <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
        <template #cell-vehicule="{ value }">{{ value?.immatriculation }}</template>
        <template #cell-statut_collec="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>