<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/reclamations'))
const onglet = ref('Ouverte')
const recherche = ref('')
const choisie = ref(null)
const f = reactive({ reponse: '', statut: 'En traitement' })

const compte = (s) => (data.value || []).filter((r) => r.statut === s).length
const onglets = computed(() => [{ key: 'Ouverte', label: 'Ouvertes', count: compte('Ouverte') }, { key: 'En traitement', label: 'En traitement', count: compte('En traitement') }, { key: 'toutes', label: 'Toutes', count: (data.value || []).length }])
const liste = computed(() => (data.value || []).filter((r) => (onglet.value === 'toutes' || r.statut === onglet.value)
  && (!recherche.value || `${nomComplet(r.client?.utilisateur)} ${r.description} ${r.client?.quartiers?.[0]?.nom_quart}`.toLowerCase().includes(recherche.value.toLowerCase()))))
const courante = computed(() => (data.value || []).find((r) => r.id_reclam === choisie.value))
const duClient = computed(() => (data.value || []).filter((r) => r.id_client === courante.value?.id_client))
const choisir = (r) => { choisie.value = r.id_reclam; Object.assign(f, { reponse: r.reponse || '', statut: r.statut === 'Clôturée' ? 'Clôturée' : 'En traitement' }) }
watch(data, (d) => { if (d && !courante.value) { const p = d.find((r) => r.statut === 'Ouverte') || d[0]; if (p) choisir(p) } })

const etapes = computed(() => {
  const r = courante.value
  if (!r) return []
  const i = ['Ouverte', 'En traitement', 'Clôturée'].indexOf(r.statut)
  return [
    { titre: 'Ouverte', sous: `Envoyée par ${nomCourt(r.client?.utilisateur)} ${fmtRelatif(r.date_soumi).toLowerCase()}`, etat: 'done' },
    { titre: 'En traitement', sous: r.reponse ? `Réponse envoyée ${fmtRelatif(r.date_reponse).toLowerCase()}` : 'Dès que vous répondez', etat: i >= 2 ? 'done' : i === 1 ? 'now' : 'todo' },
    { titre: 'Clôturée', sous: 'Quand le problème est réglé', etat: i === 2 ? 'done' : 'todo' },
  ]
})
const enregistrer = async (avecReponse) => {
  const corps = { statut: f.statut }
  if (avecReponse) corps.reponse = f.reponse
  const ok = await run(() => api(`/reclamations/${courante.value.id_reclam}`, { method: 'PATCH', body: corps }), avecReponse ? 'Réponse envoyée.' : 'Statut enregistré.')
  if (ok) reload()
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Gestion</span><h1>Réclamations</h1></div>
    <div class="acts"><span class="inp" style="width: 280px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Client, quartier, mot…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-side" style="grid-template-columns: 340px minmax(0, 1fr)">
      <div class="card">
        <UiTabs v-model="onglet" :items="onglets" />
        <button v-for="r in liste" :key="r.id_reclam" type="button" class="opt" :class="{ on: choisie === r.id_reclam }" style="flex-direction: column; align-items: flex-start; gap: 4px" @click="choisir(r)">
          <b>{{ titreReclamation(r) }}</b>
          <span class="row" style="width: 100%"><UiAv :user="r.client?.utilisateur" :size="22" /><span class="muted">{{ nomCourt(r.client?.utilisateur) }} · {{ r.client?.quartiers?.[0]?.nom_quart }} · {{ fmtRelatif(r.date_soumi) }}</span><UiBadge class="right" :status="r.statut" /></span>
        </button>
        <p v-if="!liste.length" class="empty">Aucune réclamation.</p>
      </div>

      <div v-if="courante" class="card">
        <div class="row"><UiAv :user="courante.client?.utilisateur" :size="44" /><div><b>{{ nomCourt(courante.client?.utilisateur) }}</b><p class="muted">Client · {{ courante.client?.quartiers?.[0]?.nom_quart }} · {{ courante.client?.utilisateur?.tel }}</p></div><UiBadge class="right" :status="courante.statut" /></div>
        <hr class="sep" />
        <h2>{{ titreReclamation(courante) }}</h2>
        <div class="row wrap"><span v-if="courante.collecte" class="chip"><UiIcon name="truck" :size="14" />Collecte n° {{ courante.collecte.id_collect }} · {{ courante.collecte.quartier?.nom_quart }} · {{ fmtRelatif(courante.collecte.date_prevue).toLowerCase() }}</span><span class="muted">Envoyée {{ fmtRelatif(courante.date_soumi).toLowerCase() }}</span></div>
        <span class="eyebrow">{{ nomCourt(courante.client?.utilisateur).toUpperCase() }} · {{ fmtRelatif(courante.date_soumi).toUpperCase() }}</span>
        <div class="bubble">{{ courante.description }}</div>
        <label class="field"><span>Votre réponse</span><textarea v-model="f.reponse" style="min-height: 120px" placeholder="Écrivez votre réponse au client…" /></label>
        <div class="grid g2">
          <div><span class="lbl">Nouveau statut</span><div class="row" style="margin-top: 6px"><button v-for="s in ['En traitement', 'Clôturée']" :key="s" type="button" class="btn sm" :class="{ d: f.statut === s }" @click="f.statut = s"><UiIcon :name="s === 'Clôturée' ? 'check' : 'clock'" :size="14" />{{ s }}</button></div>
            <p class="hint" style="margin-top: 6px">Le client voit la réponse et le nouveau statut dans son espace.</p></div>
          <div class="suivi"><span class="eyebrow">Suivi de la réclamation</span><UiSteps :steps="etapes" /></div>
        </div>
        <div class="alert gris" style="margin-top: auto"><UiIcon name="history" :size="16" /><span class="grow">{{ nomCourt(courante.client?.utilisateur) }} a envoyé {{ duClient.length }} réclamation(s) : {{ duClient.filter((r) => r.statut === 'Ouverte').length }} ouverte(s), {{ duClient.filter((r) => r.statut === 'En traitement').length }} en traitement, {{ duClient.filter((r) => r.statut === 'Clôturée').length }} clôturée(s).</span></div>
        <div class="row" style="justify-content: flex-end"><button class="btn" :disabled="busy" @click="enregistrer(false)">Enregistrer sans envoyer</button><button class="btn p" :disabled="busy || !f.reponse" @click="enregistrer(true)"><UiIcon name="check" :size="15" />Envoyer la réponse</button></div>
      </div>
      <div v-else class="card"><p class="empty">Aucune réclamation à afficher.</p></div>
    </div>
  </UiState>
</template>
