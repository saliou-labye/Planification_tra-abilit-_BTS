<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({ reclamations: await api('/reclamations'), collectes: await api('/collectes') }))
const f = reactive({ description: '', id_collect: '' })
const choisie = ref(null)
watch(data, (d) => { if (d?.reclamations.length && !choisie.value) choisie.value = d.reclamations[0].id_reclam })
const courante = computed(() => data.value?.reclamations.find((r) => r.id_reclam === choisie.value))
const passees = computed(() => (data.value?.collectes || []).filter((c) => isoDate(c.date_prevue) <= aujourdhui()).sort((a, b) => b.date_prevue.localeCompare(a.date_prevue)).slice(0, 12))
const etapes = computed(() => {
  const r = courante.value
  if (!r) return []
  const i = ['Ouverte', 'En traitement', 'Clôturée'].indexOf(r.statut)
  return [
    { titre: 'Ouverte', sous: fmtJourLong(r.date_soumi).replace(/^./, (m) => m.toUpperCase()), etat: 'done' },
    { titre: 'En traitement', sous: r.reponse ? `L’agence a répondu ${fmtJourLong(r.date_reponse)}` : 'L’agence va répondre', etat: i >= 2 ? 'done' : i === 1 ? 'now' : 'todo' },
    { titre: 'Clôturée', sous: 'Quand le problème est réglé', etat: i === 2 ? 'done' : 'todo' },
  ]
})
const envoyer = async () => {
  const ok = await run(() => api('/reclamations', { method: 'POST', body: { description: f.description, id_collect: f.id_collect || null } }), 'Réclamation envoyée à l’agence.')
  if (ok) { f.description = ''; f.id_collect = ''; choisie.value = null; reload() }
}
</script>

<template>
  <PageHead eyebrow="Aide" title="Mes réclamations" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-side" style="grid-template-columns: 340px minmax(0, 1fr)">
      <div class="col" style="gap: 16px">
        <div class="card"><div class="row"><h3>Mes réclamations</h3><span class="muted right">{{ data.reclamations.length }} au total</span></div>
          <button v-for="r in data.reclamations" :key="r.id_reclam" type="button" class="opt" :class="{ on: choisie === r.id_reclam }" style="flex-direction: column; align-items: flex-start; gap: 4px" @click="choisie = r.id_reclam">
            <span class="row" style="width: 100%"><UiBadge :status="r.statut" /><span class="muted right">{{ fmtRelatif(r.date_soumi) }}</span></span><b>{{ titreReclamation(r) }}</b><span class="muted">{{ r.description.slice(0, 60) }}…</span></button>
          <p v-if="!data.reclamations.length" class="empty">Aucune réclamation.</p></div>
        <form class="card" @submit.prevent="envoyer">
          <h3>Nouvelle réclamation</h3>
          <label class="field"><span>Collecte concernée (facultatif)</span><span class="inp"><UiIcon name="truck" :size="15" /><select v-model="f.id_collect"><option value="">Aucune collecte précise</option><option v-for="c in passees" :key="c.id_collect" :value="c.id_collect">{{ fmtJour(c.date_prevue) }} · n° {{ c.id_collect }}</option></select></span></label>
          <label class="field"><span>Votre message</span><textarea v-model="f.description" placeholder="Écrivez ce qui s’est passé…" required /></label>
          <button class="btn p block lg" :disabled="busy"><UiIcon name="message" :size="16" />Envoyer à l’agence</button>
        </form>
      </div>

      <div v-if="courante" class="card">
        <UiBadge :status="courante.statut" style="align-self: flex-start" /><h2 style="font-size: 24px">{{ titreReclamation(courante) }}</h2>
        <p class="muted">Envoyée le {{ fmtJourLong(courante.date_soumi) }}{{ courante.collecte ? ' · liée à la collecte du ' + fmtJour(courante.collecte.date_prevue) : '' }}</p>
        <hr class="sep" />
        <div class="col" style="align-items: flex-end"><span class="eyebrow">Vous · {{ fmtJour(courante.date_soumi) }}</span><div class="bubble">{{ courante.description }}</div></div>
        <div v-if="courante.reponse" class="col"><span class="eyebrow">L’agence · {{ fmtJour(courante.date_reponse) }}</span><div class="bubble agence">{{ courante.reponse }}</div></div>
        <p v-else class="muted">L’agence n’a pas encore répondu.</p>
        <div class="suivi" style="margin-top: auto"><span class="eyebrow">Suivi</span><UiSteps :steps="etapes" /></div>
      </div>
      <div v-else class="card"><p class="empty">Vous n’avez pas encore envoyé de réclamation.</p></div>
    </div>
  </UiState>
</template>
