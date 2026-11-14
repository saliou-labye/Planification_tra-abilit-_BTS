<script setup>
definePageMeta({ layout: 'dashboard', title: 'Mes déchets triés' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/dechets'))
const f = reactive({ type_dechet: WASTE_TYPES[0], poid_estime: '' })

const envoyer = async () => {
  const ok = await run(() => api('/dechets', { method: 'POST', body: { ...f } }), 'Déchets déclarés.')
  if (ok) { f.poid_estime = ''; reload() }
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Mes déchets déclarés">
        <UiTable :columns="[{ key: 'type_dechet', label: 'Type' }, { key: 'poid_estime', label: 'Estimé' }, { key: 'poids_reel', label: 'Pesé' }, { key: 'statut_vente', label: 'Statut' }]" :rows="data" empty="Aucun déchet déclaré.">
          <template #cell-type_dechet="{ value }"><UiWaste :type="value" /></template>
          <template #cell-poid_estime="{ value }">{{ fmtKg(value) }}</template>
          <template #cell-poids_reel="{ value }">{{ value == null ? '—' : fmtKg(value) }}</template>
          <template #cell-statut_vente="{ value }"><UiBadge :status="value" /></template>
        </UiTable>
      </UiCard>
      <UiCard title="Déclarer des déchets">
        <form class="form" @submit.prevent="envoyer">
          <label class="field"><span>Type de déchet</span><select v-model="f.type_dechet"><option v-for="t in WASTE_TYPES" :key="t">{{ t }}</option></select></label>
          <label class="field"><span>Poids estimé (kg)</span><input v-model.number="f.poid_estime" type="number" min="0.1" step="0.1" required /></label>
          <button class="btn p" :disabled="busy">Déclarer</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>