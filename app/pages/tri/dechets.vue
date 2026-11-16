<script setup>
definePageMeta({ layout: 'dashboard', title: 'Déchets déclarés par les clients' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/dechets'))
const aControler = computed(() => (data.value || []).filter((d) => d.statut_vente === 'Déclaré'))
const controles = computed(() => (data.value || []).filter((d) => d.statut_vente !== 'Déclaré'))
const poids = reactive({})

const decider = async (d, decision) => {
  const poids_reel = poids[d.id_dechet] ?? d.poid_estime
  const ok = await run(() => api(`/dechets/${d.id_dechet}/controler`, { method: 'PATCH', body: { poids_reel, decision } }), decision === 'accepter' ? 'Déchet accepté.' : 'Déchet refusé.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="À contrôler" sub="Pesez le déchet, puis acceptez-le ou refusez-le. Les déchets organiques partent en fumier, les autres en vente.">
      <UiTable :columns="[{ key: 'type_dechet', label: 'Type' }, { key: 'client', label: 'Client' }, { key: 'poid_estime', label: 'Estimé' }, { key: 'reel', label: 'Poids réel (kg)' }, { key: 'act', label: '' }]" :rows="aControler" empty="Rien à contrôler.">
        <template #cell-type_dechet="{ value }"><UiWaste :type="value" /></template>
        <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-poid_estime="{ value }">{{ fmtKg(value) }}</template>
        <template #cell-reel="{ row }"><input v-model.number="poids[row.id_dechet]" type="number" min="0" step="0.1" :placeholder="String(row.poid_estime)" style="width: 110px; min-height: 38px; border: 1px solid #C5CCC7; border-radius: 10px; padding: 0 8px" /></template>
        <template #cell-act="{ row }">
          <div class="row"><button class="btn sm p" :disabled="busy" @click="decider(row, 'accepter')">Accepter</button><button class="btn sm r" :disabled="busy" @click="decider(row, 'refuser')">Refuser</button></div>
        </template>
      </UiTable>
    </UiCard>
    <UiCard title="Déjà contrôlés">
      <UiTable :columns="[{ key: 'type_dechet', label: 'Type' }, { key: 'poids_reel', label: 'Poids réel' }, { key: 'destination', label: 'Destination' }, { key: 'statut_vente', label: 'Statut' }]" :rows="controles" empty="Aucun.">
        <template #cell-type_dechet="{ value }"><UiWaste :type="value" /></template>
        <template #cell-poids_reel="{ value }">{{ fmtKg(value) }}</template>
        <template #cell-statut_vente="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>