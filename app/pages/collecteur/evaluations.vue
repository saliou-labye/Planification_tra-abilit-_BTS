<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { data, loading, error, reload } = useLoad(async () => {
  const [me, ev] = await Promise.all([api('/me'), api('/evaluations')])
  return { quartier: me.quartier, ev }
})
const onglet = ref('tous')
const liste = computed(() => (data.value?.ev.evaluations || []).filter((e) => onglet.value === 'tous' || e.note_obte === 5))
const cinq = computed(() => data.value?.ev.repartition?.[5] || 0)
const maxRep = computed(() => Math.max(1, ...Object.values(data.value?.ev.repartition || {})))
</script>

<template>
  <PageHead eyebrow="Mon travail" title="Mes évaluations" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-side" style="grid-template-columns: 340px minmax(0, 1fr)">
      <div class="card">
        <span class="eyebrow">Ma moyenne</span>
        <div style="font: 800 54px Fustat; color: var(--sapin); line-height: 1">{{ fmtNum(data.ev.moyenne, 1) }} <small style="font-size: 20px; color: var(--encre-douce)">/ 5</small></div>
        <UiStars :model-value="data.ev.moyenne" :size="22" /><p class="muted">{{ data.ev.total }} avis des habitants de {{ data.quartier?.nom_quart }}</p>
        <hr class="sep" />
        <div v-for="n in [5, 4, 3, 2, 1]" :key="n" class="row"><span style="width: 26px; font-weight: 800">{{ n }} <span style="color: #E5B100">★</span></span><div class="bar grow"><i :style="{ width: ((data.ev.repartition?.[n] || 0) / maxRep) * 100 + '%', background: '#E5B100' }" /></div><b style="width: 30px; text-align: right">{{ data.ev.repartition?.[n] || 0 }}</b></div>
        <hr class="sep" />
        <b>Ma moyenne, mois par mois</b>
        <div v-for="m in data.ev.par_mois" :key="m.mois" class="hbar" style="grid-template-columns: 90px 1fr 34px"><span style="text-transform: capitalize">{{ m.mois }}</span><div class="track" style="background: #E5B100"><span v-if="m.moyenne" class="dot" :style="{ left: (m.moyenne / 5) * 100 + '%', background: '#E5B100' }" /></div><b>{{ m.moyenne ?? '—' }}</b></div>
        <div class="alert gris" style="margin-top: auto"><UiIcon name="info" :size="16" />Chaque client de votre quartier peut noter de 1 à 5 et laisser un commentaire (RF-14).</div>
      </div>

      <div class="card">
        <div class="row wrap"><div><h2>Derniers avis</h2><p class="muted">Les commentaires laissés après les collectes.</p></div><span class="right"><UiTabs v-model="onglet" :items="[{ key: 'tous', label: 'Tous', count: data.ev.total }, { key: 'cinq', label: '5 étoiles', count: cinq }]" /></span></div>
        <div class="grid g2">
          <div v-for="e in liste" :key="e.id_evalu" class="suivi col" style="gap: 6px"><div class="row"><UiAv :user="e.client?.utilisateur" :size="30" /><div><b>{{ nomCourt(e.client?.utilisateur) }}</b><p class="muted">{{ fmtJour(e.date_evalue) }}</p></div><span class="right"><UiStars :model-value="Number(e.note_obte)" :size="12" /></span></div><p v-if="e.commentaire">« {{ e.commentaire }} »</p></div>
        </div>
        <p v-if="!liste.length" class="empty">Aucun avis pour le moment.</p>
      </div>
    </div>
  </UiState>
</template>
