<script setup>
definePageMeta({ layout: 'dashboard', title: 'Tableau de bord' })
const api = useApi()
const { data, loading, error, reload } = useLoad(async () => ({ stats: await api('/dashboard'), collectes: await api('/collectes') }))
const prochaines = computed(() => (data.value?.collectes || []).filter((c) => ['Planifiée', 'En cours'].includes(c.statut_collec)).slice(0, 6))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <UiStat label="Collectes du mois" :value="data.stats.collectes_du_mois" />
      <UiStat label="Paiements à jour" :value="data.stats.taux_paiement_mois + ' %'" :hint="`Mois ${moisCle()}`" />
      <UiStat label="Réclamations ouvertes" :value="data.stats.reclamations_ouvertes" />
      <UiStat label="Signalements à traiter" :value="data.stats.signalements_a_traiter" />
    </div>
    <div class="grid g3">
      <UiStat label="Déchets triés" :value="fmtKg(data.stats.dechets_tries_kg)" />
      <UiStat label="Note moyenne des collecteurs" :value="data.stats.note_moyenne_collecteurs || '—'" hint="sur 5" />
      <div class="stat">
        <div class="l">Collectes par statut</div>
        <div class="row" style="margin-top: 8px"><span v-for="c in data.stats.collectes_par_statut" :key="c.statut_collec" class="row"><UiBadge :status="c.statut_collec" /> <b>{{ c.total }}</b></span><span v-if="!data.stats.collectes_par_statut.length" class="muted">Aucune collecte</span></div>
      </div>
    </div>
    <UiCard title="Prochaines collectes">
      <template #action><NuxtLink to="/admin/collectes" class="btn sm p">Planifier</NuxtLink></template>
      <UiTable :columns="[{ key: 'date_prevue', label: 'Date' }, { key: 'quartier', label: 'Quartier' }, { key: 'collecteur', label: 'Collecteur' }, { key: 'vehicule', label: 'Véhicule' }, { key: 'statut_collec', label: 'Statut' }]" :rows="prochaines" empty="Aucune collecte à venir.">
        <template #cell-date_prevue="{ value }">{{ fmtDateLong(value) }}</template>
        <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
        <template #cell-collecteur="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-vehicule="{ value }">{{ value?.immatriculation }}</template>
        <template #cell-statut_collec="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>