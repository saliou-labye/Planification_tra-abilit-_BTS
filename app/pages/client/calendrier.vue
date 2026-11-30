<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { data, loading, error, reload } = useLoad(async () => {
  const [me, collectes] = await Promise.all([api('/me'), api('/collectes')])
  return { quartier: me.quartier, collectes }
})
const mois = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const choisie = ref(null)
const detail = ref(null)

const grille = computed(() => { const d0 = lundi(mois.value); return Array.from({ length: 42 }, (_, i) => ajouterJours(d0, i)) })
const ligne = computed(() => (grille.value[35].getMonth() === mois.value.getMonth() ? 6 : 5) * 7)
const duJour = (j) => (data.value?.collectes || []).find((c) => isoDate(c.date_prevue) === isoDate(j))
const prochaines = computed(() => (data.value?.collectes || []).filter((c) => isoDate(c.date_prevue) > aujourdhui() && c.statut_collec === 'Planifiée').slice(0, 3))
const choisir = async (c) => {
  choisie.value = c.id_collect
  try { detail.value = await api(`/collectes/${c.id_collect}`) } catch { detail.value = null }
}
watch(data, (d) => { if (d) { const c = d.collectes.find((x) => estAujourdhui(x.date_prevue)) || d.collectes.find((x) => isoDate(x.date_prevue) >= aujourdhui()); if (c) choisir(c) } })
const decaler = (n) => { mois.value = new Date(mois.value.getFullYear(), mois.value.getMonth() + n, 1) }
</script>

<template>
  <PageHead :eyebrow="fmtMoisAnnee(mois).toUpperCase()" title="Calendrier des collectes">
    <button class="iconbtn" @click="decaler(-1)"><UiIcon name="chevL" :size="16" /></button><button class="btn sm" @click="mois = new Date(new Date().getFullYear(), new Date().getMonth(), 1)">Ce mois-ci</button><button class="iconbtn" @click="decaler(1)"><UiIcon name="chevR" :size="16" /></button>
  </PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr)">
      <div class="card">
        <div class="row"><h2>{{ fmtMoisAnnee(mois) }}</h2><span class="chip right"><UiIcon name="pin" :size="13" />Quartier {{ data.quartier?.nom_quart }}</span></div>
        <div class="cal">
          <div v-for="h in ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM']" :key="h" class="h">{{ h }}</div>
          <div v-for="j in grille.slice(0, ligne)" :key="j.toISOString()" class="d" :class="{ cur: j.getMonth() === mois.getMonth(), out: j.getMonth() !== mois.getMonth(), today: estAujourdhui(j), has: duJour(j), pick: duJour(j) && choisie === duJour(j).id_collect }" @click="duJour(j) && choisir(duJour(j))">
            <span>{{ j.getDate() }}<i v-if="estAujourdhui(j)" class="today-dot" /></span>
            <template v-if="duJour(j)"><UiTruck :statut="duJour(j).statut_collec" :width="40" :tricycle="duJour(j).vehicule?.type_vehicule === 'Tricycle'" /><small>{{ duJour(j).statut_collec }}</small></template>
          </div>
        </div>
        <div class="legend"><span v-for="s in ['Planifiée', 'En cours', 'Effectuée', 'Annulée']" :key="s"><i :style="{ background: TRUCK_COLOR[s] }" />{{ s }}</span></div>
      </div>

      <div class="col" style="gap: 16px">
        <div v-if="detail" class="card">
          <div class="row"><div><span class="eyebrow">{{ fmtJourLong(detail.date_prevue).toUpperCase() }}</span><h2>Collecte n° {{ detail.id_collect }}</h2></div><UiBadge class="right" :status="detail.statut_collec" /></div>
          <div class="row"><UiIcon name="user" :size="15" /><span class="muted">Collecteur</span><span class="right row"><UiAv :user="detail.collecteur?.utilisateur" :size="24" /><b>{{ nomCourt(detail.collecteur?.utilisateur) }}</b></span></div>
          <div class="row"><UiIcon name="truck" :size="15" /><span class="muted">Véhicule</span><b class="right">{{ plaque(detail.vehicule?.immatriculation).pays }} {{ plaque(detail.vehicule?.immatriculation).numero }} · {{ detail.vehicule?.type_vehicule?.toLowerCase() }}</b></div>
          <div class="row"><UiIcon name="building" :size="15" /><span class="muted">Quartier</span><b class="right">{{ detail.quartier?.nom_quart }}</b></div>
          <UiSteps :steps="etapesCollecte(detail)" />
        </div>
        <div class="card">
          <h2>Prochaines collectes</h2>
          <div v-for="c in prochaines" :key="c.id_collect" class="row"><span class="wi" style="background: var(--gris-doux); color: var(--encre-douce)"><UiIcon name="calendar" :size="14" /></span><div class="grow"><b>{{ fmtJourLong(c.date_prevue).replace(/^./, (m) => m.toUpperCase()) }}</b><p class="muted">{{ nomCourt(c.collecteur?.utilisateur) }} · {{ plaque(c.vehicule?.immatriculation).pays }} {{ plaque(c.vehicule?.immatriculation).numero }}</p></div><UiBadge status="Planifiée" /></div>
          <p v-if="!prochaines.length" class="empty">Aucune collecte planifiée.</p>
          <p class="muted" style="margin-top: auto">Vous voyez seulement les collectes de votre quartier.</p>
        </div>
      </div>
    </div>
  </UiState>
</template>
