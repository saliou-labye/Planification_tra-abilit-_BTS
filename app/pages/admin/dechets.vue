<script setup>
definePageMeta({ layout: 'dashboard', title: 'Déchets et ventes' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/dechets'))
const filtre = ref('')
const lignes = computed(() => (data.value || []).filter((d) => !filtre.value || d.statut_vente === filtre.value))
const STATUTS = ['Déclaré', 'Acheté', 'Refusé', 'Vendu', 'Transformé']
const total = (statut) => (data.value || []).filter((d) => d.statut_vente === statut).reduce((s, d) => s + Number(d.poids_reel || 0), 0)
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <UiStat label="Déchets déclarés" :value="(data || []).length" />
      <UiStat label="En stock (acheté)" :value="fmtKg(total('Acheté'))" />
      <UiStat label="Vendu aux partenaires" :value="fmtKg(total('Vendu'))" />
      <UiStat label="Transformé en fumier" :value="fmtKg(total('Transformé'))" />
    </div>

    <UiCard title="Traçabilité des déchets triés" sub="Du client qui déclare jusqu’au partenaire qui achète.">
      <template #action>
        <select v-model="filtre" class="btn sm" aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          <option v-for="s in STATUTS" :key="s">{{ s }}</option>
        </select>
      </template>
      <UiTable :columns="[{ key: 'type_dechet', label: 'Déchet' }, { key: 'client', label: 'Client' }, { key: 'poid_estime', label: 'Poids estimé' }, { key: 'poids_reel', label: 'Poids réel' }, { key: 'statut_vente', label: 'Statut' }, { key: 'destination', label: 'Destination' }, { key: 'service_trie', label: 'Service de tri' }, { key: 'transaction', label: 'Vendu à' }]" :rows="lignes" empty="Aucun déchet.">
        <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-poid_estime="{ value }">{{ fmtKg(value) }}</template>
        <template #cell-poids_reel="{ value }">{{ value == null ? '—' : fmtKg(value) }}</template>
        <template #cell-statut_vente="{ value }"><UiBadge :status="value" /></template>
        <template #cell-service_trie="{ value }">{{ value ? nomComplet(value.utilisateur) : '—' }}</template>
        <template #cell-transaction="{ value }">{{ value ? `${nomComplet(value.partenaire?.utilisateur)} · ${fmtDate(value.date_traitement)}` : '—' }}</template>
      </UiTable>
    </UiCard>
  </UiState>
</template>
