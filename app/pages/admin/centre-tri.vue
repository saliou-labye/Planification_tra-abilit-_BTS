<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const mois = ref(moisCle())
const options = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return moisCle(d) })
const { data, loading, error, reload } = useLoad(async () => {
  const [synthese, stock, transactions] = await Promise.all([api(`/centre-tri?mois=${encodeURIComponent(mois.value)}`), api('/stock'), api('/transactions')])
  return { synthese, stock, transactions }
})
watch(mois, reload)
const COULEURS = ['#6E7B84', '#E5B100', '#3B6FD8', '#14A38B', '#E8741A']
const max = computed(() => Math.max(1, ...(data.value?.synthese.par_partenaire || []).map((p) => Number(p.montant))))
const aValider = computed(() => (data.value?.transactions || []).filter((t) => t.statut === 'À valider').reduce((s, t) => s + Number(t.montant_payer), 0))
const stock = computed(() => (data.value?.stock.categories || []).map((c) => ({ label: c.type, type: c.type, value: c.quantite, color: WASTE[c.type]?.color })))
</script>

<template>
  <PageHead eyebrow="Pilotage" title="Centre de tri">
    <select v-model="mois" style="width: 190px; height: 42px"><option v-for="m in options" :key="m" :value="m">{{ moisLabel(m) }}</option></select>
  </PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat jaune"><div class="row"><span class="ic"><UiIcon name="wallet" :size="18" /></span><b>Payé par les partenaires</b></div><div class="big">{{ fmtMoney(data.synthese.paye_partenaires.montant) }}</div><p>{{ data.synthese.paye_partenaires.n }} transactions validées</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--bleu-doux); color: var(--bleu)"><UiIcon name="box" :size="18" /></span><b>Vendu aux partenaires</b></div><div class="big">{{ fmtKg(data.synthese.vendu_kg) }}</div><p class="muted">Tous types confondus</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--violet-doux); color: var(--violet)"><UiIcon name="recycle" :size="18" /></span><b>Acheté aux clients</b></div><div class="big">{{ fmtKg(data.synthese.achete_clients.kg) }}</div><p class="muted">{{ data.synthese.achete_clients.lots }} lots pesés et achetés</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="clock" :size="18" /></span><b>À valider par le tri</b></div><div class="big">{{ data.synthese.a_valider.n }} <small>demande{{ data.synthese.a_valider.n > 1 ? 's' : '' }}</small></div>
        <p class="muted">{{ data.synthese.a_valider.premiere ? `${data.synthese.a_valider.premiere.prenom_utilisateur} ${data.synthese.a_valider.premiere.nom_utilisateur} · ${fmtMoney(data.synthese.a_valider.premiere.montant_payer)}` : 'Rien en attente' }}</p></div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr)">
      <div class="col" style="gap: 16px">
        <div class="card">
          <div class="row"><div><h2>Ce que paie chaque partenaire</h2><p class="muted">Transactions validées en {{ moisNom(mois) }}, en FCFA.</p></div><span v-if="aValider" class="badge b-jaune right"><UiIcon name="clock" :size="12" />+ {{ fmtMoney(aValider) }} à valider</span></div>
          <div v-for="(p, i) in data.synthese.par_partenaire" :key="p.nom_utilisateur + p.prenom_utilisateur" class="hbar" style="grid-template-columns: 150px 1fr 80px"><span>{{ p.prenom_utilisateur }} {{ p.nom_utilisateur }}</span>
            <div class="track" :style="{ background: COULEURS[i % 5] }"><span class="dot" :style="{ left: (Number(p.montant) / max) * 88 + '%', background: COULEURS[i % 5] }" /></div><b style="text-align: right">{{ fmtNum(p.montant, 0) }}</b></div>
          <p v-if="!data.synthese.par_partenaire.length" class="empty">Aucune vente validée ce mois-ci.</p>
        </div>
        <div class="card">
          <div class="row"><div><h2>Toutes les transactions</h2><p class="muted">Vous voyez tout ; c’est le service de tri qui valide.</p></div><span class="badge b-gris right"><UiIcon name="eye" :size="12" />Lecture seule</span></div>
          <div class="tw"><table class="tbl"><thead><tr><th>Partenaire</th><th>Type</th><th>Quantité</th><th>Montant</th><th>Validée par</th><th>Statut</th></tr></thead><tbody>
            <tr v-for="t in data.transactions" :key="t.id_transac"><td><b>{{ nomComplet(t.partenaire?.utilisateur) }}</b><p class="muted">{{ fmtRelatif(t.date_demande) }}</p></td><td><UiWaste :type="t.type_dechet" /></td><td>{{ fmtKg(t.quantite_achetee) }}</td><td class="strong">{{ fmtMoney(t.montant_payer) }}</td><td>{{ t.service_trie ? nomCourt(t.service_trie.utilisateur) : '—' }}</td><td><UiBadge :status="t.statut" /></td></tr>
          </tbody></table></div>
        </div>
      </div>
      <div class="card">
        <div class="row"><h2>Stock du centre</h2><span class="muted right"><b style="font: 800 22px Fustat; color: var(--sapin)">{{ fmtNum(data.stock.total_kg / 1000, 2) }}</b> t à vendre</span></div>
        <UiLolli :items="stock" :format="(v) => fmtKg(v)" />
        <div class="suivi row"><span class="wi" style="background: var(--brun)"><UiIcon name="leaf" :size="14" /></span><span>Organique : {{ fmtNum(data.synthese.fumier_kg / 1000, 1) }} t transformée en fumier en {{ moisNom(mois) }}</span></div>
      </div>
    </div>
  </UiState>
</template>
