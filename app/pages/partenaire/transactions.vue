<script setup>
definePageMeta({ layout: 'dashboard', title: 'Mes transactions' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/transactions'))
const total = computed(() => (data.value || []).reduce((s, t) => s + Number(t.montant_payer), 0))
const kg = computed(() => (data.value || []).reduce((s, t) => s + Number(t.quantite_achetee), 0))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g3">
      <UiStat label="Transactions" :value="data.length" />
      <UiStat label="Quantité achetée" :value="fmtKg(kg)" />
      <UiStat label="Montant payé" :value="fmtMoney(total)" />
    </div>
    <UiCard title="Historique">
      <UiTable :columns="[{ key: 'date_traitement', label: 'Date' }, { key: 'quantite_achetee', label: 'Quantité' }, { key: 'montant_payer', label: 'Montant' }]" :rows="data" empty="Aucune transaction.">
        <template #cell-date_traitement="{ value }">{{ fmtDate(value) }}</template>
        <template #cell-quantite_achetee="{ value }">{{ fmtKg(value) }}</template>
        <template #cell-montant_payer="{ value }">{{ fmtMoney(value) }}</template>
      </UiTable>
    </UiCard>
  </UiState>
</template>