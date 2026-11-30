<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({ transactions: await api('/transactions'), stock: await api('/stock') }))
const choisie = ref(null)
const courante = computed(() => data.value?.transactions.find((t) => t.id_transac === choisie.value))
watch(data, (d) => { if (d && !courante.value) { const t = d.transactions.find((x) => x.statut === 'À valider') || d.transactions[0]; if (t) choisie.value = t.id_transac } })
const validees = computed(() => (data.value?.transactions || []).filter((t) => t.statut === 'Validée' && memeMois(t.date_traitement, moisCle())))
const aValider = computed(() => (data.value?.transactions || []).filter((t) => t.statut === 'À valider'))
const stockType = computed(() => data.value?.stock.categories.find((c) => c.type === courante.value?.type_dechet)?.quantite || 0)
const decider = async (action) => {
  const ok = await run(() => api(`/transactions/${courante.value.id_transac}/${action}`, { method: 'PATCH' }), action === 'valider' ? 'Transaction validée : les lots passent à « Vendu ».' : 'Demande refusée.')
  if (ok) reload()
}
</script>

<template>
  <PageHead eyebrow="Ventes" title="Transactions des partenaires" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g3">
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="wallet" :size="18" /></span><b>Vendu en {{ moisNom(moisCle()) }}</b></div><div class="big">{{ fmtMoney(validees.reduce((s, t) => s + Number(t.montant_payer), 0)) }}</div><p class="muted">{{ validees.length }} transactions validées</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--bleu-doux); color: var(--bleu)"><UiIcon name="box" :size="18" /></span><b>Quantité vendue</b></div><div class="big">{{ fmtKg(validees.reduce((s, t) => s + Number(t.quantite_achetee), 0)) }}</div><p class="muted">Tous types confondus</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="clock" :size="18" /></span><b>À valider</b></div><div class="big">{{ aValider.length }} <small>demande{{ aValider.length > 1 ? 's' : '' }}</small></div><p class="muted">{{ aValider[0] ? nomComplet(aValider[0].partenaire?.utilisateur) + ' · ' + fmtRelatif(aValider[0].date_demande).toLowerCase() : 'Rien en attente' }}</p></div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(290px, 1fr)">
      <div class="card"><div><h2>Demandes et transactions</h2><p class="muted">Le partenaire paie par Mobile Money ; vous vérifiez la référence, puis validez.</p></div>
        <div class="tw"><table class="tbl"><thead><tr><th>Partenaire et date</th><th>Type</th><th>Quantité</th><th>Montant</th><th>Statut</th></tr></thead><tbody>
          <tr v-for="t in data.transactions" :key="t.id_transac" class="click" :class="{ sel: choisie === t.id_transac }" @click="choisie = t.id_transac"><td><b>{{ nomComplet(t.partenaire?.utilisateur) }}</b><p class="muted">{{ fmtRelatif(t.date_demande) }}</p></td><td><UiWaste :type="t.type_dechet" /></td><td>{{ fmtKg(t.quantite_achetee) }}</td><td class="strong">{{ fmtMoney(t.montant_payer) }}</td><td><UiBadge :status="t.statut" /></td></tr>
        </tbody></table></div><p v-if="!data.transactions.length" class="empty">Aucune transaction.</p></div>

      <div v-if="courante" class="card">
        <div class="row"><div><span class="eyebrow">Demande d’achat</span><h2>{{ nomComplet(courante.partenaire?.utilisateur) }}</h2></div><UiBadge class="right" :status="courante.statut" /></div>
        <div class="row"><UiIcon name="recycle" :size="15" /><span class="muted">Type</span><span class="right"><UiWaste :type="courante.type_dechet" /></span></div>
        <div class="row"><UiIcon name="box" :size="15" /><span class="muted">Quantité</span><b class="right">{{ fmtKg(courante.quantite_achetee) }}</b></div>
        <div class="row"><UiIcon name="wallet" :size="15" /><span class="muted">Prix agence</span><b class="right">{{ fmtMoney(courante.prix_unitaire) }} le kilo</b></div>
        <div v-if="courante.statut === 'À valider'" class="alert vert" style="flex-direction: column"><b>Stock de {{ courante.type_dechet.toLowerCase() }} {{ fmtKg(stockType) }}</b><div class="progress" style="width: 100%"><i :style="{ width: Math.min(100, (courante.quantite_achetee / Math.max(1, stockType)) * 100) + '%' }" /></div><span>{{ courante.quantite_achetee <= stockType ? 'La demande ne dépasse pas le stock (RG-16).' : 'La demande dépasse le stock disponible.' }}</span></div>
        <div class="card sapin"><span class="eyebrow" style="color: #b9cdbd">Montant total</span><div style="font: 800 32px Fustat; color: var(--jaune)">{{ fmtMoney(courante.montant_payer) }}</div><p class="small" style="color: #b9cdbd">{{ fmtKg(courante.quantite_achetee) }} × {{ fmtMoney(courante.prix_unitaire) }} (RG-15)</p></div>
        <div class="row"><UiIcon name="phone" :size="15" /><span class="muted">Paiement</span><span class="badge b-bleu right">{{ courante.operateur }}</span></div>
        <div class="row"><UiIcon name="file" :size="15" /><span class="muted">Référence</span><b class="right">{{ courante.reference }}</b></div>
        <template v-if="courante.statut === 'À valider'">
          <div class="alert gris"><UiIcon name="info" :size="16" />Vérifiez cette référence dans les SMS du téléphone de l’agence.</div>
          <div class="row" style="margin-top: auto"><button class="btn r" :disabled="busy" @click="decider('refuser')">Refuser</button><button class="btn p grow" :disabled="busy || courante.quantite_achetee > stockType" @click="decider('valider')"><UiIcon name="check" :size="15" />Valider la transaction</button></div>
          <p class="muted center">Ensuite : stock {{ fmtKg(stockType - courante.quantite_achetee) }}, lots « Vendu ».</p>
        </template>
        <p v-else class="muted" style="margin-top: auto">Traitée par {{ nomCourt(courante.service_trie?.utilisateur) }} le {{ fmtJour(courante.date_traitement) }}.</p>
      </div>
    </div>
  </UiState>
</template>
