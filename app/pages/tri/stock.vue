<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/stock'))
const items = computed(() => (data.value?.categories || []).map((c) => ({ label: c.type, type: c.type, value: c.quantite, color: WASTE[c.type]?.color })))
const exporter = () => telechargerCsv('stock-centre-de-tri.csv', [['Catégorie', 'Kg disponibles', 'Prix FCFA/kg'], ...data.value.categories.map((c) => [c.type, c.quantite, c.prix]), ['Fumier (kg)', data.value.fumier_kg, '']])
</script>

<template>
  <PageHead eyebrow="Centre de tri" title="Stock des déchets triés"><button class="btn" :disabled="!data" @click="exporter"><UiIcon name="download" :size="15" />Exporter</button></PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid" style="grid-template-columns: repeat(5, minmax(0, 1fr))">
      <div v-for="c in data.categories" :key="c.type" class="stat"><div class="row"><UiWaste :type="c.type" :label="false" :size="36" /><b>{{ c.type }}</b></div><div class="big">{{ fmtNum(c.quantite, 0) }} <small>kg</small></div><p class="muted">Prix agence : {{ fmtMoney(c.prix) }} le kilo</p></div>
      <div class="stat sapin"><div class="row"><UiWaste type="Organique" :label="false" :size="36" /><b>Fumier</b></div><div class="big">{{ fmtNum(data.fumier_kg / 1000, 1) }} <small style="color: #fff">t</small></div><p style="color: #b9cdbd">Organique, en {{ moisNom(moisCle()) }}</p></div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(260px, 1fr)">
      <div class="card"><div class="row"><div><h2>Stock par catégorie</h2><p class="muted">Ce qui peut être vendu aujourd’hui aux partenaires. L’organique part en fumier.</p></div><span class="badge b-gris right">{{ fmtNum(data.total_kg / 1000, 2) }} t au total</span></div><UiLolli :items="items" :format="(v) => fmtKg(v)" :height="270" /></div>
      <div class="card"><div class="row"><h2>Mouvements récents</h2></div>
        <div v-for="(m, i) in data.mouvements" :key="i" class="row"><span class="wi" :style="{ background: m.sens === 'entree' ? 'var(--vert-doux)' : 'var(--orange-doux)', color: m.sens === 'entree' ? 'var(--vert)' : 'var(--orange)', width: '34px', height: '34px' }"><UiIcon :name="m.sens === 'entree' ? 'download' : 'arrowU'" :size="15" /></span>
          <div class="grow"><b>{{ m.type }} · {{ m.sens === 'entree' ? '+' : '−' }} {{ fmtKg(m.kg) }}</b><p class="muted">{{ m.libelle }} · {{ fmtJour(m.date) }}</p></div></div>
        <p v-if="!data.mouvements.length" class="empty">Aucun mouvement.</p></div>
    </div>
  </UiState>
</template>
