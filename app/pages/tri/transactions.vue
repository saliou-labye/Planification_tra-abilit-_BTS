<script setup>
definePageMeta({ layout: 'dashboard', title: 'Transactions des partenaires' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({
  transactions: await api('/transactions'), stock: await api('/stock'), partenaires: await api('/partenaires'),
}))
const f = reactive({ id_partenaire: '', type_dechet: '', quantite_achetee: '', prix_unitaire: '' })
const total = computed(() => (Number(f.quantite_achetee) || 0) * (Number(f.prix_unitaire) || 0))
const dispo = computed(() => data.value?.stock.find((s) => s.type_dechet === f.type_dechet)?.quantite || 0)

const valider = async () => {
  const ok = await run(() => api('/transactions', { method: 'POST', body: { ...f } }), 'Transaction enregistrée.')
  if (ok) { f.quantite_achetee = ''; reload() }
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Transactions enregistrées">
        <UiTable :columns="[{ key: 'date_traitement', label: 'Date' }, { key: 'partenaire', label: 'Partenaire' }, { key: 'quantite_achetee', label: 'Quantité' }, { key: 'montant_payer', label: 'Montant' }]" :rows="data.transactions" empty="Aucune transaction.">
          <template #cell-date_traitement="{ value }">{{ fmtDate(value) }}</template>
          <template #cell-partenaire="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
          <template #cell-quantite_achetee="{ value }">{{ fmtKg(value) }}</template>
          <template #cell-montant_payer="{ value }">{{ fmtMoney(value) }}</template>
        </UiTable>
      </UiCard>
      <UiCard title="Valider une vente" sub="À enregistrer après réception du paiement du partenaire.">
        <form class="form" @submit.prevent="valider">
          <label class="field"><span>Partenaire</span>
            <select v-model="f.id_partenaire" required><option value="" disabled>Choisir…</option><option v-for="p in data.partenaires" :key="p.id_partenaire" :value="p.id_partenaire">{{ nomComplet(p.utilisateur) }}</option></select>
          </label>
          <label class="field"><span>Type de déchet</span>
            <select v-model="f.type_dechet" required><option value="" disabled>Choisir…</option><option v-for="s in data.stock" :key="s.type_dechet" :value="s.type_dechet">{{ s.type_dechet }} ({{ fmtKg(s.quantite) }})</option></select>
          </label>
          <label class="field"><span>Quantité (kg){{ f.type_dechet ? ` — max ${fmtKg(dispo)}` : '' }}</span><input v-model.number="f.quantite_achetee" type="number" min="0.1" step="0.1" :max="dispo || undefined" required /></label>
          <label class="field"><span>Prix unitaire (FCFA / kg)</span><input v-model.number="f.prix_unitaire" type="number" min="1" required /></label>
          <div class="card sapin"><span class="muted">Montant total</span><b class="big" style="font-size: 28px">{{ fmtMoney(total) }}</b></div>
          <button class="btn p" :disabled="busy">Enregistrer la vente</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>