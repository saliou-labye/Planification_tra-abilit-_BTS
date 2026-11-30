<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user } = useAuth()
const toast = useToast()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [me, collectes, ev] = await Promise.all([api('/me'), api('/collectes'), api('/evaluations')])
  return { quartier: me.quartier, collectes, ev }
})
const detail = ref(null)
const courante = computed(() => {
  const l = data.value?.collectes || []
  return l.find((c) => estAujourdhui(c.date_prevue) && c.statut_collec !== 'Annulée') || l.find((c) => c.statut_collec === 'En cours') || l.find((c) => isoDate(c.date_prevue) >= aujourdhui() && c.statut_collec === 'Planifiée')
})
watch(courante, async (c) => { if (c) { try { detail.value = await api(`/collectes/${c.id_collect}`) } catch { detail.value = null } } }, { immediate: true })
const prochaines = computed(() => (data.value?.collectes || []).filter((c) => c.statut_collec === 'Planifiée' && c.id_collect !== courante.value?.id_collect).slice(0, 3))
const duMois = computed(() => (data.value?.collectes || []).filter((c) => memeMois(c.date_prevue, moisCle())))
const faites = computed(() => duMois.value.filter((c) => ['Effectuée', 'Réceptionnée'].includes(c.statut_collec)))
const dernier = computed(() => data.value?.ev.evaluations[0])
const action = computed(() => (courante.value?.statut_collec === 'Planifiée' ? 'demarrer' : 'confirmer'))
const agir = async () => {
  const ok = await run(() => api(`/collectes/${courante.value.id_collect}/${action.value}`, { method: 'PATCH' }), action.value === 'demarrer' ? 'Collecte démarrée.' : 'Collecte confirmée : la date effective est enregistrée.')
  if (ok) reload()
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">{{ fmtEntete(new Date()) }}</span><h1>Bonjour, {{ user?.prenom_utilisateur }}</h1></div>
    <div class="acts"><span class="chip"><UiIcon name="pin" :size="14" />{{ data?.quartier?.nom_quart || 'Aucun quartier' }}</span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr)">
      <div class="col" style="gap: 16px">
        <div v-if="courante" class="card sapin" style="gap: 14px">
          <div class="row"><div><span class="eyebrow" style="color: #b9cdbd">Collecte {{ estAujourdhui(courante.date_prevue) ? 'du jour' : 'à venir' }}</span><h1 style="color: #fff; font-size: 36px">Collecte n° {{ courante.id_collect }}</h1><p style="color: #c9dccd">Quartier {{ courante.quartier?.nom_quart }}</p></div><span class="right"><UiTruck :statut="courante.statut_collec" :width="90" /></span></div>
          <UiTournee :quartier="courante.quartier?.nom_quart" />
          <div class="trace-h"><UiSteps v-if="detail" :steps="etapesCollecte(detail, { mode: 'action' })" /></div>
          <div class="row wrap"><UiPlaque :immat="courante.vehicule?.immatriculation" /><span style="color: #c9dccd">{{ courante.vehicule?.type_vehicule }} · le véhicule de cette collecte</span>
            <button v-if="['Planifiée', 'En cours'].includes(courante.statut_collec)" class="btn y lg right" :disabled="busy || (courante.statut_collec === 'Planifiée' && !estAujourdhui(courante.date_prevue))" @click="agir"><UiIcon name="check" :size="16" />{{ action === 'demarrer' ? 'Démarrer la collecte' : 'Confirmer : collecte effectuée' }}</button></div>
        </div>
        <div v-else class="card"><p class="empty">Aucune collecte à effectuer pour le moment.</p></div>
        <div class="grid g2">
          <div class="card"><div class="row"><span class="wi" style="background: var(--vert-doux); color: var(--vert)"><UiIcon name="check" :size="15" /></span><b>Effectuées en {{ moisNom(moisCle()) }}</b></div><div style="font: 800 38px Fustat; color: var(--sapin)">{{ faites.length }}</div>
            <div class="row"><UiTruck v-for="c in duMois.slice(0, 9)" :key="c.id_collect" :statut="c.statut_collec" :width="26" /></div><p class="muted">{{ duMois.filter((c) => c.statut_collec === 'Annulée').length }} annulée, {{ duMois.filter((c) => c.statut_collec === 'En cours').length }} en cours</p></div>
          <div class="card"><div class="row"><span class="wi" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="star" :size="15" /></span><b>Ma note</b></div><div style="font: 800 38px Fustat; color: var(--sapin)">{{ fmtNum(data.ev.moyenne, 1) }} <small style="font-size: 16px; color: var(--encre-douce)">/ 5</small></div><UiStars :model-value="data.ev.moyenne" :size="18" /><p class="muted">{{ data.ev.total }} avis des habitants de {{ data.quartier?.nom_quart }}</p></div>
        </div>
      </div>

      <div class="col" style="gap: 16px">
        <div class="card"><div class="row"><h3>Prochaines collectes</h3><NuxtLink to="/collecteur/collectes" class="right" style="color: var(--vert); font-weight: 800">Tout voir</NuxtLink></div>
          <div v-for="c in prochaines" :key="c.id_collect" class="row"><UiTruck statut="Planifiée" :width="36" /><div class="grow"><b>{{ fmtJour(c.date_prevue) }}</b><p class="muted">N° {{ c.id_collect }} · {{ plaque(c.vehicule?.immatriculation).pays }} {{ plaque(c.vehicule?.immatriculation).numero }}</p></div><UiBadge status="Planifiée" /></div>
          <p v-if="!prochaines.length" class="empty">Rien de planifié.</p></div>
        <div class="card"><h3>Bon à savoir</h3>
          <div class="row" style="align-items: flex-start"><span class="wi" style="background: var(--vert-doux); color: var(--vert)"><UiIcon name="pin" :size="14" /></span><div><b>Un seul quartier à la fois</b><p class="muted">{{ data.quartier?.nom_quart || '—' }}. Seul l’administrateur peut le changer (RG-04).</p></div></div>
          <div class="row" style="align-items: flex-start"><span class="wi" style="background: var(--bleu-doux); color: var(--bleu)"><UiIcon name="truck" :size="14" /></span><div><b>Le véhicule change selon la collecte</b><p class="muted">Il est indiqué sur chaque collecte.</p></div></div>
          <div class="row" style="align-items: flex-start"><span class="wi" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="clock" :size="14" /></span><div><b>La date s’enregistre toute seule</b><p class="muted">Quand vous confirmez la collecte.</p></div></div></div>
        <div v-if="dernier" class="card"><div class="row"><h3>Dernier avis</h3><span class="right"><UiStars :model-value="Number(dernier.note_obte)" :size="13" /></span></div>
          <div class="row"><UiAv :user="dernier.client?.utilisateur" :size="30" /><div><b>{{ nomCourt(dernier.client?.utilisateur) }}</b><p class="muted">{{ fmtJour(dernier.date_evalue) }}</p></div></div><p v-if="dernier.commentaire">« {{ dernier.commentaire }} »</p>
          <NuxtLink to="/collecteur/evaluations" style="color: var(--vert); font-weight: 800">Voir mes évaluations →</NuxtLink></div>
      </div>
    </div>
  </UiState>
</template>

<style scoped>
.trace-h { background: rgba(255,255,255,.06); border-radius: 16px; padding: 14px 16px; }
.trace-h :deep(.st b) { color: #fff; } .trace-h :deep(.st small) { color: #b9cdbd; } .trace-h :deep(.st .dot) { background: transparent; border-color: #4f6f5b; }
.trace-h :deep(.st.done .dot) { background: var(--tendre); border-color: var(--tendre); color: var(--sapin); } .trace-h :deep(.st::before) { background: #3d5a49; } .trace-h :deep(.st.todo b) { color: #9bb3a3; }
</style>
