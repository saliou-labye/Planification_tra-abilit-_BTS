<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [collectes, quartiers, vehicules] = await Promise.all([api('/collectes'), api('/quartiers/details'), api('/vehicules')])
  return { collectes, quartiers, vehicules }
})

const vue = ref('semaine')
const debut = ref(lundi(new Date()))
const filtreCollecteur = ref('')
const ouvert = ref(route.query.nouvelle === '1')
const f = reactive({ id_quart: '', date_prevue: aujourdhui(), id_collecteur: '', id_vehicu: '' })

const jours = computed(() => Array.from({ length: 6 }, (_, i) => ajouterJours(debut.value, i)))
const titreSemaine = computed(() => `Semaine du ${jours.value[0].getDate()} au ${jours.value[5].getDate()} ${jours.value[5].toLocaleDateString('fr-FR', { month: 'long' })}`)
const aller = (n) => { debut.value = ajouterJours(debut.value, n * 7) }
const quartiers = computed(() => data.value?.quartiers || [])
const collecteurs = computed(() => quartiers.value.flatMap((q) => q.collecteurs.map((c) => ({ ...c, id_quart: q.id_quart }))))

const du = (idQuart, jour) => (data.value?.collectes || []).filter((c) => c.id_quart === idQuart && isoDate(c.date_prevue) === isoDate(jour) && (!filtreCollecteur.value || c.id_collecteur === Number(filtreCollecteur.value)))
const quartiersActifs = computed(() => quartiers.value.filter((q) => jours.value.some((j) => du(q.id_quart, j).length)).length)
const COULEUR = { 'Planifiée': ['#FFD449', 'var(--sapin)'], 'En cours': ['#E8741A', '#fff'], 'Effectuée': ['#147A46', '#fff'], 'Réceptionnée': ['#6B4FD0', '#fff'], 'Annulée': ['#D64545', '#fff'] }

// ---- formulaire « Nouvelle collecte »
const quartierChoisi = computed(() => quartiers.value.find((q) => q.id_quart === Number(f.id_quart)))
const collecteursDuQuartier = computed(() => quartierChoisi.value?.collecteurs || [])
watch(() => f.id_quart, () => { f.id_collecteur = collecteursDuQuartier.value[0]?.id_collecteur || '' })
const prises = computed(() => (data.value?.collectes || []).filter((c) => isoDate(c.date_prevue) === f.date_prevue))
const vehiculePris = computed(() => prises.value.find((c) => c.id_vehicu === Number(f.id_vehicu)))
const collecteurPris = computed(() => prises.value.find((c) => c.id_collecteur === Number(f.id_collecteur)))
const vehiculesLibres = computed(() => (data.value?.vehicules || []).filter((v) => !prises.value.some((c) => c.id_vehicu === v.id_vehicu)))
const vehiculeChoisi = computed(() => (data.value?.vehicules || []).find((v) => v.id_vehicu === Number(f.id_vehicu)))
const conflit = computed(() => {
  if (vehiculePris.value) return `${plaque(vehiculeChoisi.value?.immatriculation).pays} ${plaque(vehiculeChoisi.value?.immatriculation).numero} fait déjà ${vehiculePris.value.quartier?.nom_quart} le ${fmtJourLong(f.date_prevue)}. Un camion ou un collecteur n’a qu’une collecte par jour.`
  if (collecteurPris.value) return `Ce collecteur a déjà une collecte le ${fmtJourLong(f.date_prevue)} (${collecteurPris.value.quartier?.nom_quart}). Un collecteur n’a qu’une collecte par jour.`
  return ''
})
const ouvrir = (idQuart = '', jour = null) => {
  ouvert.value = true
  if (idQuart) f.id_quart = idQuart
  if (jour) f.date_prevue = isoDate(jour)
}
const fermer = () => { ouvert.value = false }
const planifier = async () => {
  const ok = await run(() => api('/collectes', { method: 'POST', body: { ...f } }), 'Collecte planifiée.')
  if (ok) { fermer(); Object.assign(f, { id_quart: '', id_collecteur: '', id_vehicu: '' }); reload() }
}

// ---- vue « Mois »
const moisAffiche = ref(new Date())
const grilleMois = computed(() => {
  const premier = new Date(moisAffiche.value.getFullYear(), moisAffiche.value.getMonth(), 1)
  const d0 = lundi(premier)
  return Array.from({ length: 42 }, (_, i) => ajouterJours(d0, i))
})
const parJour = (j) => (data.value?.collectes || []).filter((c) => isoDate(c.date_prevue) === isoDate(j))
const ouvrirSemaine = (j) => { debut.value = lundi(j); vue.value = 'semaine' }
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Planification</span><h1>{{ vue === 'semaine' ? titreSemaine : fmtMoisAnnee(moisAffiche) }}</h1></div>
    <div class="acts">
      <template v-if="vue === 'semaine'"><button class="iconbtn" @click="aller(-1)"><UiIcon name="chevL" :size="16" /></button><button class="btn sm" @click="debut = lundi(new Date())">Cette semaine</button><button class="iconbtn" @click="aller(1)"><UiIcon name="chevR" :size="16" /></button></template>
      <template v-else><button class="iconbtn" @click="moisAffiche = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth() - 1, 1)"><UiIcon name="chevL" :size="16" /></button><button class="iconbtn" @click="moisAffiche = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth() + 1, 1)"><UiIcon name="chevR" :size="16" /></button></template>
      <UiTabs v-model="vue" :items="[{ key: 'semaine', label: 'Semaine' }, { key: 'mois', label: 'Mois' }]" />
      <button class="btn p" @click="ouvrir()"><UiIcon name="plus" :size="15" />Nouvelle collecte</button>
    </div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div :class="ouvert ? 'grid g-main' : ''" style="grid-template-columns: minmax(0, 1.9fr) 340px">
      <div class="card">
        <div class="row wrap">
          <span class="chip"><UiIcon name="pin" :size="14" />Lomé · {{ quartiersActifs }} quartiers sur {{ quartiers.length }}</span>
          <span class="inp" style="width: 210px"><UiIcon name="users" :size="15" /><select v-model="filtreCollecteur" style="height: 38px"><option value="">Tous les collecteurs</option><option v-for="c in collecteurs" :key="c.id_collecteur" :value="c.id_collecteur">{{ nomCourt(c) }} · {{ quartiers.find((q) => q.id_quart === c.id_quart)?.nom_quart }}</option></select></span>
          <span class="muted right">{{ jours.reduce((n, j) => n + quartiers.reduce((m, q) => m + du(q.id_quart, j).length, 0), 0) }} collectes cette semaine</span>
        </div>

        <div v-if="vue === 'semaine'" class="tw"><div style="min-width: 760px">
          <div class="weekgrid" style="margin-bottom: 8px"><div class="eyebrow" style="align-self: end">Quartier</div>
            <div v-for="j in jours" :key="j.toISOString()" class="hd" :class="{ on: estAujourdhui(j) }"><div style="font-size: 10px">{{ j.toLocaleDateString('fr-FR', { weekday: 'short' }).toUpperCase() }}</div><div style="font-size: 17px">{{ j.getDate() }}</div></div></div>
          <div v-for="q in quartiers" :key="q.id_quart" class="weekgrid" style="margin-bottom: 8px">
            <div style="align-self: center"><b>{{ q.nom_quart }}</b><p class="muted">{{ q.clients }} clients</p></div>
            <div v-for="j in jours" :key="j.toISOString()" class="cell" :class="{ free: ouvert && f.id_quart === q.id_quart && f.date_prevue === isoDate(j) && !du(q.id_quart, j).length }">
              <template v-if="du(q.id_quart, j).length">
                <NuxtLink v-for="c in du(q.id_quart, j)" :key="c.id_collect" :to="`/admin/tracabilite?collecte=${c.id_collect}`" class="tile" :style="{ background: COULEUR[c.statut_collec][0], color: COULEUR[c.statut_collec][1] }">{{ nomCourt(c.collecteur?.utilisateur) }}<br><span style="font-weight: 600; opacity: .85">{{ plaque(c.vehicule?.immatriculation).pays }} {{ plaque(c.vehicule?.immatriculation).numero }}</span></NuxtLink>
              </template>
              <button v-else-if="j >= lundi(new Date()) && isoDate(j) >= aujourdhui()" class="iconbtn" style="border: 0; background: transparent; opacity: .4" title="Planifier ici" @click="ouvrir(q.id_quart, j)"><UiIcon name="plus" :size="14" /></button>
            </div>
          </div>
        </div></div>

        <div v-else class="cal">
          <div v-for="h in ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM']" :key="h" class="h">{{ h }}</div>
          <div v-for="j in grilleMois" :key="j.toISOString()" class="d has" :class="{ cur: j.getMonth() === moisAffiche.getMonth(), out: j.getMonth() !== moisAffiche.getMonth(), today: estAujourdhui(j) }" @click="ouvrirSemaine(j)">
            <span>{{ j.getDate() }}</span><small v-if="parJour(j).length">{{ parJour(j).length }} collectes</small>
            <div class="row wrap" style="gap: 3px"><i v-for="c in parJour(j).slice(0, 6)" :key="c.id_collect" style="width: 8px; height: 8px; border-radius: 50%" :style="{ background: COULEUR[c.statut_collec][0] }" /></div>
          </div>
        </div>

        <div class="legend"><span v-for="s in STATUTS_COLLECTE" :key="s"><i :style="{ background: COULEUR[s][0] }" />{{ s }}</span></div>
      </div>

      <form v-if="ouvert" class="card" @submit.prevent="planifier">
        <div class="row"><div><span class="eyebrow">Planifier</span><h2>Nouvelle collecte</h2></div><button type="button" class="iconbtn right" @click="fermer"><UiIcon name="x" :size="15" /></button></div>
        <label class="field"><span>Quartier</span><span class="inp"><UiIcon name="building" :size="16" /><select v-model="f.id_quart" required><option value="" disabled>Choisir…</option><option v-for="q in quartiers" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }} · {{ q.clients }} clients</option></select></span></label>
        <label class="field"><span>Date prévue</span><input v-model="f.date_prevue" type="date" :min="aujourdhui()" required /></label>
        <label class="field"><span>Collecteur du quartier</span>
          <select v-model="f.id_collecteur" required><option value="" disabled>{{ f.id_quart ? 'Choisir…' : 'Choisissez d’abord un quartier' }}</option><option v-for="c in collecteursDuQuartier" :key="c.id_collecteur" :value="c.id_collecteur">{{ nomCourt(c) }}</option></select>
          <span v-if="f.id_quart && !collecteursDuQuartier.length" class="hint" style="color: var(--rouge)">Aucun collecteur n’est affecté à ce quartier (page Quartiers).</span></label>
        <label class="field"><span>Véhicule</span><select v-model="f.id_vehicu" required :style="vehiculePris ? 'border-color: var(--rouge)' : ''"><option value="" disabled>Choisir…</option><option v-for="v in data.vehicules" :key="v.id_vehicu" :value="v.id_vehicu">{{ plaque(v.immatriculation).pays }} {{ plaque(v.immatriculation).numero }} · {{ v.type_vehicule }}</option></select></label>
        <div v-if="conflit" class="alert rouge"><UiIcon name="alert" :size="16" /><div><b>{{ vehiculePris ? 'Ce camion est déjà pris ce jour-là' : 'Collecteur déjà occupé' }}</b><p>{{ conflit }}</p></div></div>
        <div v-if="vehiculesLibres.length"><span class="lbl">Camions libres ce jour-là</span>
          <div class="row wrap" style="margin-top: 6px"><button v-for="v in vehiculesLibres" :key="v.id_vehicu" type="button" class="chip" :class="{ on: Number(f.id_vehicu) === v.id_vehicu }" @click="f.id_vehicu = v.id_vehicu"><UiIcon v-if="Number(f.id_vehicu) === v.id_vehicu" name="check" :size="13" />{{ plaque(v.immatriculation).pays }} {{ plaque(v.immatriculation).numero }}</button></div></div>
        <div class="suivi" style="margin-top: auto"><p class="muted">Elle sera <UiBadge status="Planifiée" /></p><p class="muted" style="margin-top: 6px">puis suivie jusqu’à <UiBadge status="Réceptionnée" /></p></div>
        <div class="row"><button type="button" class="btn grow" @click="fermer">Annuler</button><button class="btn p grow" :disabled="busy || !!conflit"><UiIcon name="check" :size="15" />Planifier</button></div>
      </form>
    </div>
  </UiState>
</template>
