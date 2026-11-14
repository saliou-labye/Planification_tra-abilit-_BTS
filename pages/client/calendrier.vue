<script setup>
definePageMeta({ layout: 'dashboard', title: 'Calendrier des collectes' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/collectes'))
const curseur = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const titre = computed(() => curseur.value.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))
const COULEUR = { 'Planifiée': 'b-jaune', 'En cours': 'b-orange', 'Effectuée': 'b-vert', 'Réceptionnée': 'b-violet', 'Annulée': 'b-rouge' }

const cases = computed(() => {
  const y = curseur.value.getFullYear(), m = curseur.value.getMonth()
  const decalage = (new Date(y, m, 1).getDay() + 6) % 7 // lundi = 0
  const out = Array(decalage).fill(null)
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    out.push({ d, iso, items: (data.value || []).filter((c) => jour(c.date_prevue) === iso) })
  }
  return out
})
const bouger = (n) => { curseur.value = new Date(curseur.value.getFullYear(), curseur.value.getMonth() + n, 1) }
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard :title="titre" sub="Les collectes de votre quartier">
      <template #action>
        <div class="row"><button class="btn sm" @click="bouger(-1)">‹</button><button class="btn sm" @click="bouger(1)">›</button></div>
      </template>
      <div class="cal">
        <div v-for="j in ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']" :key="j" class="h">{{ j }}</div>
        <template v-for="(c, i) in cases" :key="i">
          <div v-if="!c" class="j vide" />
          <div v-else class="j" :class="{ auj: c.iso === today() }">
            {{ c.d }}
            <span v-for="x in c.items" :key="x.id_collect" class="pt" :class="COULEUR[x.statut_collec]">{{ x.statut_collec }}</span>
          </div>
        </template>
      </div>
    </UiCard>
    <UiCard title="Toutes mes collectes">
      <UiTable :columns="[{ key: 'date_prevue', label: 'Date prévue' }, { key: 'quartier', label: 'Quartier' }, { key: 'collecteur', label: 'Collecteur' }, { key: 'statut_collec', label: 'Statut' }]" :rows="data || []" empty="Aucune collecte planifiée.">
        <template #cell-date_prevue="{ value }">{{ fmtDateLong(value) }}</template>
        <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
        <template #cell-collecteur="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-statut_collec="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>