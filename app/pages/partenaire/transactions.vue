<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/transactions'))
const validees = computed(() => (data.value || []).filter((t) => t.statut === 'Validée'))
const attente = computed(() => (data.value || []).filter((t) => t.statut === 'À valider'))
const depuis = computed(() => { const d = validees.value.map((t) => t.date_traitement).sort()[0]; return d ? moisNom(moisCle(d)) : 'le début' })
</script>

<template>
  <PageHead eyebrow="Achats" title="Mes transactions"><NuxtLink to="/partenaire/achat" class="btn p lg"><UiIcon name="cart" :size="16" />Faire un achat</NuxtLink></PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g3">
      <div class="stat"><div class="row"><span class="ic" style="background: var(--bleu-doux); color: var(--bleu)"><UiIcon name="box" :size="18" /></span><b>Acheté depuis {{ depuis }}</b></div><div class="big">{{ fmtKg(validees.reduce((s, t) => s + Number(t.quantite_achetee), 0)) }}</div><p class="muted">{{ validees.length }} achats validés</p></div>
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="wallet" :size="18" /></span><b>Payé à l’agence</b></div><div class="big">{{ fmtMoney(validees.reduce((s, t) => s + Number(t.montant_payer), 0)) }}</div><p class="muted">Toutes transactions validées</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="clock" :size="18" /></span><b>En attente</b></div><div class="big">{{ attente.length }} <small>demande{{ attente.length > 1 ? 's' : '' }}</small></div><p class="muted">{{ attente[0] ? fmtKg(attente[0].quantite_achetee) + ' de ' + attente[0].type_dechet.toLowerCase() + ' · ' + fmtRelatif(attente[0].date_demande).toLowerCase() : 'Rien en attente' }}</p></div>
    </div>

    <div class="card">
      <div class="row"><div><h2>Toutes mes transactions</h2><p class="muted">Quantité, montant et date de traitement par le service de tri.</p></div><span class="chip right"><UiIcon name="calendar" :size="13" />{{ new Date().getFullYear() }}</span></div>
      <div class="tw"><table class="tbl"><thead><tr><th>Date</th><th>Type</th><th>Quantité</th><th>Prix au kilo</th><th>Montant</th><th>Statut</th><th /></tr></thead><tbody>
        <tr v-for="t in data" :key="t.id_transac"><td>{{ fmtRelatif(t.date_traitement || t.date_demande) }}</td><td><UiWaste :type="t.type_dechet" /></td><td>{{ fmtKg(t.quantite_achetee) }}</td><td>{{ fmtMoney(t.prix_unitaire) }}</td><td class="strong">{{ fmtMoney(t.montant_payer) }}</td><td><UiBadge :status="t.statut" /></td>
          <td class="muted" style="text-align: right">{{ t.statut === 'À valider' ? 'Paiement à vérifier' : t.statut === 'Validée' ? 'Détail' : '—' }}</td></tr>
      </tbody></table></div>
      <p v-if="!data.length" class="empty">Vous n’avez encore fait aucun achat.</p>
      <div class="alert gris"><UiIcon name="info" :size="16" />Le service de tri valide la transaction après avoir vérifié votre paiement Mobile Money.</div>
    </div>
  </UiState>
</template>
