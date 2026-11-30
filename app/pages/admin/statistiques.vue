<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const mois = ref(moisCle())
const options = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return moisCle(d) })
const { data, loading, error, reload } = useLoad(() => api(`/statistiques?mois=${encodeURIComponent(mois.value)}`))
watch(mois, reload)

const COULEUR = { 'Réceptionnée': '#6B4FD0', 'Effectuée': '#147A46', 'En cours': '#E8741A', 'Planifiée': '#FFD449', 'Annulée': '#D64545' }
const statuts = computed(() => ['Réceptionnée', 'Effectuée', 'En cours', 'Planifiée', 'Annulée'].map((s) => ({ s, n: data.value?.collectes.par_statut[s] || 0 })))
const pourcent = (n) => (data.value?.collectes.total ? Math.round((n * 100) / data.value.collectes.total) : 0)
const teintePaiement = (t) => (t >= 80 ? '#147A46' : t >= 75 ? '#E5B100' : '#E8741A')
const categories = computed(() => Object.entries(data.value?.dechets.par_categorie || {}).map(([type, kg]) => ({ label: type, type, value: Number(kg), color: WASTE[type]?.color })))
const exporter = () => {
  const d = data.value
  telechargerCsv(`statistiques-${mois.value.replace('/', '-')}.csv`, [
    ['Statistiques', moisLabel(mois.value)], [], ['Collectes par statut', 'Nombre'], ...statuts.value.map((s) => [s.s, s.n]), [],
    ['Quartier', 'Taux de paiement (%)'], ...d.paiement.par_quartier.map((q) => [q.quartier, q.taux]), [],
    ['Catégorie', 'Kg triés'], ...categories.value.map((c) => [c.label, c.value]), [],
    ['Collecteur', 'Quartier', 'Moyenne', 'Avis'], ...d.notes.collecteurs.map((c) => [`${c.prenom_utilisateur} ${c.nom_utilisateur}`, c.quartier, c.moyenne, c.avis]),
  ])
}
</script>

<template>
  <PageHead eyebrow="Pilotage" title="Statistiques">
    <select v-model="mois" style="width: 190px; height: 42px"><option v-for="m in options" :key="m" :value="m">{{ moisLabel(m) }}</option></select>
    <button class="btn" :disabled="!data" @click="exporter"><UiIcon name="download" :size="16" />Exporter</button>
  </PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g2">
      <div class="card">
        <h2>Collectes par statut</h2><p class="muted">Pour {{ moisLabel(mois).toLowerCase() }}</p>
        <div class="row"><span class="big" style="font: 800 40px Fustat; color: var(--sapin)">{{ data.collectes.total }}</span><span class="muted">collectes</span></div>
        <div class="progress" style="height: 10px"><i v-for="s in statuts" :key="s.s" :style="{ width: pourcent(s.n) + '%', background: COULEUR[s.s] }" /></div>
        <div v-for="s in statuts" :key="s.s" class="row"><UiTruck :statut="s.s" :width="34" /><b>{{ s.s }}</b><b class="right">{{ s.n }}</b><span class="muted" style="width: 44px; text-align: right">{{ pourcent(s.n) }} %</span></div>
        <div class="alert vert"><UiIcon name="check" :size="16" />{{ data.collectes.taux_realisation }} % réalisées : {{ data.collectes.realisees }} collectes sur {{ data.collectes.total }}, {{ data.collectes.annulees }} annulées.</div>
      </div>

      <div class="card">
        <div class="row"><div><h2>Taux de paiement</h2><p class="muted">Part des clients qui ont payé, par quartier.</p></div><span class="badge b-jaune right">{{ data.paiement.moyenne }} % en tout</span></div>
        <div v-for="q in data.paiement.par_quartier" :key="q.quartier" class="hbar"><span>{{ q.quartier }}</span>
          <div class="track" :style="{ background: teintePaiement(q.taux) }"><span class="dot" :style="{ left: q.taux + '%', background: teintePaiement(q.taux) }" /></div><b style="text-align: right">{{ q.taux }} %</b></div>
        <div class="legend"><span><i style="background: #147A46" />80 % et plus</span><span><i style="background: #E5B100" />75 à 79 %</span><span><i style="background: #E8741A" />moins de 75 %</span></div>
      </div>

      <div class="card">
        <div class="row"><div><h2>Déchets triés en {{ moisLabel(mois).split(' ')[0].toLowerCase() }}</h2><p class="muted">Quantités sorties du tri, par catégorie.</p></div><span class="badge b-gris right">{{ fmtNum(data.dechets.kg / 1000, 1) }} t</span></div>
        <UiLolli v-if="categories.length" :items="categories" :format="(v) => fmtNum(v / 1000, 1) + ' t'" />
        <p v-else class="empty">Aucun déchet pesé ce mois-ci.</p>
      </div>

      <div class="card">
        <div class="row"><div><h2>Notes moyennes des collecteurs</h2><p class="muted">{{ data.notes.avis }} avis en {{ moisLabel(mois).split(' ')[0].toLowerCase() }} · moyenne {{ fmtNum(data.notes.moyenne, 1) }} sur 5</p></div></div>
        <div v-for="(c, i) in data.notes.collecteurs" :key="c.id_collecteur" class="row" :style="i === 0 ? 'background: var(--jaune-doux); border-radius: 12px; padding: 6px 8px' : 'padding: 6px 8px'">
          <span class="num" style="width: 16px">{{ i + 1 }}</span><UiAv :user="c" :size="28" /><b>{{ c.prenom_utilisateur }} {{ (c.nom_utilisateur || '').charAt(0) }}.</b><span class="muted">{{ c.quartier }}</span>
          <span class="right row"><UiStars :model-value="Number(c.moyenne)" :size="13" /><b>{{ fmtNum(c.moyenne, 1) }}</b><span class="muted" style="width: 56px; text-align: right">{{ c.avis }} avis</span></span>
        </div>
        <p v-if="!data.notes.collecteurs.length" class="empty">Aucun avis ce mois-ci.</p>
      </div>
    </div>
  </UiState>
</template>
