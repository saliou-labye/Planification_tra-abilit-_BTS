<script setup>
definePageMeta({ layout: 'dashboard', title: 'Accueil' })
const api = useApi()
const cfg = useRuntimeConfig().public
const { user } = useAuth()
const { data, loading, error, reload } = useLoad(async () => {
  const [collectes, payements, dechets] = await Promise.all([api('/collectes'), api('/payements'), api('/dechets')])
  return { collectes, payements, dechets }
})
const prochaine = computed(() => (data.value?.collectes || []).find((c) => ['Planifiée', 'En cours'].includes(c.statut_collec) && jour(c.date_prevue) >= today()))
const facture = computed(() => (data.value?.payements || []).find((p) => p.mois_concerne === moisCle()))
const actions = [
  ['/client/dechets', 'Déclarer', 'recycle'], ['/client/signalements', 'Signaler', 'alert'],
  ['/client/reclamations', 'Réclamer', 'chat'], ['/client/evaluations', 'Noter', 'star'],
]
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <p>Bonjour, <b>{{ user?.prenom_utilisateur }}</b></p>
    <div class="grid g-main">
      <div class="card sapin">
        <p class="muted">PROCHAINE COLLECTE</p>
        <template v-if="prochaine">
          <h2 class="big" style="color: #fff">{{ fmtDateLong(prochaine.date_prevue) }}</h2>
          <div class="row"><UiBadge :status="prochaine.statut_collec" /><span class="muted">{{ prochaine.quartier?.nom_quart }}</span></div>
        </template>
        <h2 v-else style="color: #fff">Aucune collecte planifiée pour le moment</h2>
        <NuxtLink to="/client/calendrier" class="btn y" style="align-self: flex-start">Voir le calendrier</NuxtLink>
      </div>
      <div class="card jaune">
        <p>FACTURE DE {{ moisCle() }}</p>
        <div class="big">{{ fmtMoney(cfg.montantMensuel) }}</div>
        <UiBadge v-if="facture" :status="facture.statut_pay" />
        <NuxtLink v-else to="/client/paiements" class="btn d" style="align-self: flex-start">Payer maintenant</NuxtLink>
      </div>
    </div>

    <div class="grid g4">
      <NuxtLink v-for="a in actions" :key="a[0]" :to="a[0]" class="card" style="align-items: center; text-align: center; color: var(--sapin); font-weight: 700">
        <UiIcon :name="a[2]" :size="28" /> {{ a[1] }}
      </NuxtLink>
    </div>

    <UiCard title="Mes déchets déclarés">
      <template #action><NuxtLink to="/client/dechets" class="btn sm">Tout voir</NuxtLink></template>
      <UiTable :columns="[{ key: 'type_dechet', label: 'Type' }, { key: 'poid_estime', label: 'Poids estimé' }, { key: 'statut_vente', label: 'Statut' }]" :rows="(data.dechets || []).slice(0, 5)" empty="Aucun déchet déclaré.">
        <template #cell-type_dechet="{ value }"><UiWaste :type="value" /></template>
        <template #cell-poid_estime="{ value }">{{ fmtKg(value) }}</template>
        <template #cell-statut_vente="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>