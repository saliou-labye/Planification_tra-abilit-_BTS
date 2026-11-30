<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const imprimer = () => window.print()
const { data, loading, error, reload } = useLoad(async () => {
  const [payements, me] = await Promise.all([api('/payements'), api('/me')])
  return { paiement: payements.find((p) => p.id_paiy === Number(route.params.id)), me }
})
</script>

<template>
  <PageHead eyebrow="Paiements · Reçu" :title="data?.paiement ? `Reçu de ${moisLabel(data.paiement.mois_concerne).toLowerCase()}` : 'Reçu'">
    <NuxtLink to="/client/paiements" class="btn"><UiIcon name="arrowR" :size="15" style="transform: scaleX(-1)" />Retour aux paiements</NuxtLink><button class="btn p" @click="imprimer"><UiIcon name="printer" :size="15" />Imprimer</button>
  </PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div v-if="!data.paiement || data.paiement.statut_pay !== 'Payé'" class="card"><p class="empty">Ce reçu n’est disponible qu’après la confirmation du paiement par l’agence.</p></div>
    <div v-else class="card recu" style="padding: 34px; gap: 18px">
      <div class="row"><UiLogo /><div style="margin-left: 12px"><b>EcoTri</b><p class="muted">Collecte des ordures ménagères · Lomé</p></div><div class="right" style="text-align: right"><span class="eyebrow">Reçu n°</span><div style="font: 800 28px Fustat; color: var(--sapin)">{{ data.paiement.id_paiy }}</div></div></div>
      <hr style="border: 0; border-top: 2px solid var(--sapin); width: 100%" />
      <div class="grid g2">
        <div class="col" style="gap: 6px"><span class="eyebrow">Client</span>
          <div class="row"><span class="muted" style="width: 90px">Nom</span><b>{{ nomComplet(data.me.utilisateur) }}</b></div>
          <div class="row"><span class="muted" style="width: 90px">Quartier</span><b>{{ data.me.quartier?.nom_quart }}</b></div>
          <div class="row"><span class="muted" style="width: 90px">Téléphone</span><b>{{ data.me.utilisateur.tel }}</b></div></div>
        <div class="col" style="gap: 6px"><span class="eyebrow">Paiement</span>
          <div class="row"><span class="muted" style="width: 110px">Mois concerné</span><b>{{ moisLabel(data.paiement.mois_concerne) }}</b></div>
          <div class="row"><span class="muted" style="width: 110px">Envoyé par</span><b>{{ data.paiement.operateur }} · {{ data.paiement.numero_envoi }}</b></div>
          <div class="row"><span class="muted" style="width: 110px">Référence</span><b>{{ data.paiement.reference }}</b></div>
          <div class="row"><span class="muted" style="width: 110px">Confirmé le</span><b>{{ fmtDate(data.paiement.date_confirmation) }}</b></div></div>
      </div>
      <table class="tbl" style="min-width: 0"><thead><tr><th>Désignation</th><th>Mois</th><th style="text-align: right">Montant</th></tr></thead><tbody><tr><td class="strong">Collecte des ordures ménagères</td><td>{{ moisLabel(data.paiement.mois_concerne) }}</td><td style="text-align: right">{{ fmtMoney(data.paiement.montant) }}</td></tr></tbody></table>
      <div class="row between"><b style="font-size: 16px">Total payé</b><b style="font: 800 28px Fustat; color: var(--sapin)">{{ fmtMoney(data.paiement.montant) }}</b></div>
      <hr style="border: 0; border-top: 1px dashed var(--trait); width: 100%" />
      <div class="row"><div style="border: 2px solid var(--vert); color: var(--vert); border-radius: 12px; padding: 8px 14px; font-weight: 800"><UiIcon name="check" :size="14" /> PAYÉ<br><small>{{ fmtDate(data.paiement.date_confirmation).toUpperCase() }}</small></div><p class="muted">Paiement Mobile Money vérifié et confirmé par l’agence. Reçu généré par l’application.</p></div>
      <p class="muted center">Merci de garder votre quartier propre.</p>
    </div>
  </UiState>
</template>
