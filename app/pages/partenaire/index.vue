<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user } = useAuth()
const { data, loading, error, reload } = useLoad(async () => ({ stock: await api('/stock'), transactions: await api('/transactions'), parametres: await api('/parametres') }))
const encours = computed(() => data.value?.transactions.find((t) => t.statut === 'À valider'))
const premier = computed(() => data.value?.stock.categories.find((c) => c.quantite > 0)?.type)
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Achats · {{ fmtEntete(new Date()).replace(/ \d{4}$/, '') }}</span><h1>Déchets disponibles</h1></div>
    <div class="acts"><span class="chip"><UiIcon name="store" :size="14" />{{ nomComplet(user) }}</span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="card sapin" style="padding: 34px"><span class="eyebrow" style="color: var(--tendre)">Déchets triés, prêts à recycler</span><h1 style="color: #fff; font-size: 38px">Achetez directement au centre de tri</h1><p style="color: #c9dccd">Vous payez par Mobile Money ; le service de tri vérifie, puis valide.</p></div>
    <div class="grid g4">
      <div v-for="c in data.stock.categories" :key="c.type" class="card flat">
        <div class="row" style="padding: 18px; background: var(--gris-doux)" :style="{ background: WASTE[c.type].soft }"><UiWaste :type="c.type" :label="false" :size="48" /><span class="badge b-vert right"><UiIcon name="check" :size="11" />Trié au centre</span></div>
        <div class="col" style="padding: 18px; gap: 6px"><h2>{{ c.type }}</h2><div><b style="font: 800 28px Fustat; color: var(--sapin)">{{ fmtNum(c.quantite, 0) }}</b> <span class="muted">kg disponibles</span></div><p class="muted">Prix agence : {{ fmtMoney(c.prix) }} le kilo</p>
          <NuxtLink :to="`/partenaire/achat?type=${encodeURIComponent(c.type)}`" class="btn block" :class="{ p: c.type === premier }"><UiIcon name="cart" :size="15" />Acheter</NuxtLink></div>
      </div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr)">
      <div class="card"><h2>Comment acheter</h2><p class="muted">Trois étapes, du choix à la validation.</p>
        <div class="grid g3">
          <div class="suivi"><span class="badge b-gris">1</span><b style="display: block; margin-top: 8px">Choisissez la quantité</b><p class="muted">Le type, puis les kilos. Jamais plus que le stock.</p></div>
          <div class="suivi"><span class="badge b-gris">2</span><b style="display: block; margin-top: 8px">Payez par Mobile Money</b><p class="muted">Flooz ou Mixx by Yas, au {{ data.parametres.numero_agence }}.</p></div>
          <div class="suivi"><span class="badge b-gris">3</span><b style="display: block; margin-top: 8px">Le service de tri valide</b><p class="muted">L’achat apparaît dans « Mes transactions ».</p></div>
        </div></div>
      <div class="card"><div class="row"><h3>Ma demande en cours</h3><UiBadge v-if="encours" class="right" status="À valider" /></div>
        <template v-if="encours">
          <div class="row"><UiWaste :type="encours.type_dechet" /><span class="muted">{{ fmtKg(encours.quantite_achetee) }}</span><b class="right">{{ fmtMoney(encours.montant_payer) }}</b></div>
          <UiSteps :steps="[{ titre: 'Demande envoyée', sous: fmtRelatif(encours.date_demande), etat: 'done' }, { titre: 'Paiement envoyé', sous: encours.operateur, etat: 'done' }, { titre: 'Vérification par le service de tri', sous: 'Il contrôle la référence, puis valide', etat: 'now' }]" />
          <NuxtLink to="/partenaire/transactions" class="btn block">Voir mes transactions<UiIcon name="arrowR" :size="15" /></NuxtLink></template>
        <p v-else class="empty">Aucune demande en cours.</p></div>
    </div>
  </UiState>
</template>
