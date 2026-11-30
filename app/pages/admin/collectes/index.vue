<script setup>
definePageMeta({ layout: 'dashboard', title: 'Planification des collectes' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({
  collectes: await api('/collectes'), quartiers: await api('/quartiers'), vehicules: await api('/vehicules'), utilisateurs: await api('/utilisateurs'),
}))
const collecteurs = computed(() => (data.value?.utilisateurs || []).filter((u) => u.role === 'collecteur'))
const services = computed(() => (data.value?.utilisateurs || []).filter((u) => u.role === 'service_trie'))
const f = reactive({ date_prevue: today(), id_quart: '', id_collecteur: '', id_vehicu: '', id_servicet: '' })

const planifier = async () => {
  const ok = await run(() => api('/collectes', { method: 'POST', body: { ...f } }), 'Collecte planifiée.')
  if (ok) reload()
}
const annuler = async (c) => {
  if (!confirm('Annuler cette collecte ?')) return
  const ok = await run(() => api(`/collectes/${c.id_collect}/annuler`, { method: 'PATCH' }), 'Collecte annulée.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Collectes">
        <UiTable :columns="[{ key: 'date_prevue', label: 'Date' }, { key: 'quartier', label: 'Quartier' }, { key: 'collecteur', label: 'Collecteur' }, { key: 'vehicule', label: 'Véhicule' }, { key: 'statut_collec', label: 'Statut' }, { key: 'act', label: '' }]" :rows="data.collectes" empty="Aucune collecte.">
          <template #cell-date_prevue="{ value }">{{ fmtDate(value) }}</template>
          <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
          <template #cell-collecteur="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
          <template #cell-vehicule="{ value }">{{ value?.immatriculation }}</template>
          <template #cell-statut_collec="{ value }"><UiBadge :status="value" /></template>
          <template #cell-act="{ row }">
            <div class="row">
              <NuxtLink :to="`/admin/collectes/${row.id_collect}`" class="btn sm">Suivi</NuxtLink>
              <button v-if="row.statut_collec === 'Planifiée'" class="btn sm r" :disabled="busy" @click="annuler(row)">Annuler</button>
            </div>
          </template>
        </UiTable>
      </UiCard>
      <UiCard title="Planifier une collecte" sub="Le collecteur doit être affecté au quartier.">
        <form class="form" @submit.prevent="planifier">
          <label class="field"><span>Date prévue</span><input v-model="f.date_prevue" type="date" :min="today()" required /></label>
          <label class="field"><span>Quartier</span><select v-model="f.id_quart" required><option value="" disabled>Choisir…</option><option v-for="q in data.quartiers" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }}</option></select></label>
          <label class="field"><span>Collecteur</span><select v-model="f.id_collecteur" required><option value="" disabled>Choisir…</option><option v-for="u in collecteurs" :key="u.profil_id" :value="u.profil_id">{{ nomComplet(u) }}</option></select></label>
          <label class="field"><span>Véhicule</span><select v-model="f.id_vehicu" required><option value="" disabled>Choisir…</option><option v-for="v in data.vehicules" :key="v.id_vehicu" :value="v.id_vehicu">{{ v.immatriculation }} · {{ v.type_vehicule }}</option></select></label>
          <label class="field"><span>Service de tri</span><select v-model="f.id_servicet" required><option value="" disabled>Choisir…</option><option v-for="u in services" :key="u.profil_id" :value="u.profil_id">{{ nomComplet(u) }}</option></select></label>
          <button class="btn p" :disabled="busy">Planifier</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>