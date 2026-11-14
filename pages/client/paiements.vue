<script setup>
definePageMeta({ layout: 'dashboard', title: 'Paiements' })
const api = useApi()
const cfg = useRuntimeConfig().public
const { user } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/payements'))

// Mois proposés : les 2 mois précédents, le mois en cours et le suivant
const mois = computed(() => [-2, -1, 0, 1].map((n) => moisCle(new Date(new Date().getFullYear(), new Date().getMonth() + n, 1))))
const payes = computed(() => (data.value || []).map((p) => p.mois_concerne))
const choix = ref(moisCle())
const recu = ref(null)
const imprimer = () => window.print()

const payer = async () => {
  const ok = await run(() => api('/payements', { method: 'POST', body: { mois_concerne: choix.value, montant: cfg.montantMensuel } }), 'Paiement enregistré.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <div class="card jaune">
        <h2>Payer ma facture</h2>
        <label class="field">
          <span>Mois concerné</span>
          <select v-model="choix">
            <option v-for="m in mois" :key="m" :value="m" :disabled="payes.includes(m)">{{ m }}{{ payes.includes(m) ? ' (déjà payé)' : '' }}</option>
          </select>
        </label>
        <div class="big">{{ fmtMoney(cfg.montantMensuel) }}</div>
        <button class="btn d" :disabled="busy || payes.includes(choix)" @click="payer">Payer maintenant</button>
        <p class="muted" style="color: var(--sapin)">Paiement simulé : aucun argent réel n’est débité.</p>
      </div>
      <UiCard v-if="recu" title="Reçu de paiement">
        <p><b>{{ nomComplet(user) }}</b></p>
        <p>Mois : {{ recu.mois_concerne }}</p>
        <p>Montant : {{ fmtMoney(recu.montant) }}</p>
        <p>Date : {{ fmtDate(recu.date_pay) }}</p>
        <UiBadge :status="recu.statut_pay" />
        <button class="btn" @click="imprimer">Imprimer</button>
      </UiCard>
    </div>

    <UiCard title="Historique de mes paiements">
      <UiTable :columns="[{ key: 'mois_concerne', label: 'Mois' }, { key: 'montant', label: 'Montant' }, { key: 'date_pay', label: 'Date' }, { key: 'statut_pay', label: 'Statut' }, { key: 'recu', label: '' }]" :rows="(data || []).map((p) => ({ ...p, recu: p }))" empty="Aucun paiement.">
        <template #cell-montant="{ value }">{{ fmtMoney(value) }}</template>
        <template #cell-date_pay="{ value }">{{ fmtDate(value) }}</template>
        <template #cell-statut_pay="{ value }"><UiBadge :status="value" /></template>
        <template #cell-recu="{ value }"><button class="btn sm" @click="recu = value">Reçu</button></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>