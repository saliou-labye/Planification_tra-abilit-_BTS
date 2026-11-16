<script setup>
definePageMeta({ layout: 'dashboard', title: 'Suivi des paiements' })
const api = useApi()
const mois = ref(moisCle())
const { data, loading, error, reload } = useLoad(async () => ({
  payements: await api(`/payements?mois=${encodeURIComponent(mois.value)}`),
  impayes: await api(`/payements/impayes?mois=${encodeURIComponent(mois.value)}`),
}))
</script>

<template>
  <div class="row">
    <label class="field" style="max-width: 220px"><span>Mois (MM/AAAA)</span><input v-model="mois" pattern="(0[1-9]|1[0-2])/[0-9]{4}" @change="reload" /></label>
    <button class="btn" style="align-self: flex-end" @click="reload">Actualiser</button>
  </div>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g2">
      <UiCard :title="`Payés (${data.payements.length})`">
        <UiTable :columns="[{ key: 'client', label: 'Client' }, { key: 'montant', label: 'Montant' }, { key: 'statut_pay', label: 'Statut' }]" :rows="data.payements" empty="Aucun paiement ce mois.">
          <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
          <template #cell-montant="{ value }">{{ fmtMoney(value) }}</template>
          <template #cell-statut_pay="{ value }"><UiBadge :status="value" /></template>
        </UiTable>
      </UiCard>
      <UiCard :title="`Impayés (${data.impayes.length})`">
        <UiTable :columns="[{ key: 'utilisateur', label: 'Client' }, { key: 'tel', label: 'Téléphone' }]" :rows="data.impayes.map((c) => ({ ...c, tel: c.utilisateur?.tel }))" empty="Tous les clients sont à jour.">
          <template #cell-utilisateur="{ value }">{{ nomComplet(value) }}</template>
        </UiTable>
      </UiCard>
    </div>
  </UiState>
</template>