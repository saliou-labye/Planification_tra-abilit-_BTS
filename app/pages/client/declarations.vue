<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/dechets'))
const f = reactive({ type_dechet: 'Plastique', poid_estime: 14 })
const choisi = ref(null)
const TYPES = ['Plastique', 'Métal', 'Papier et carton', 'Verre', 'Organique']
const pas = (n) => { f.poid_estime = Math.max(1, Number(f.poid_estime || 0) + n) }
watch(data, (d) => { if (d?.length && !choisi.value) choisi.value = d[0].id_dechet })
const courant = computed(() => (data.value || []).find((d) => d.id_dechet === choisi.value))
const pesesMois = computed(() => (data.value || []).filter((d) => d.poids_reel && memeMois(d.date_pesee, moisCle())))
const kgMois = computed(() => pesesMois.value.reduce((s, d) => s + Number(d.poids_reel), 0))
const parcours = computed(() => {
  const d = courant.value
  if (!d) return []
  const achete = ['Acheté', 'Vendu', 'Transformé'].includes(d.statut_vente)
  return [
    { titre: 'Déclaré', sous: `${fmtKg(d.poid_estime)} estimés · ${fmtJourLong(d.date_declaration)}`, etat: 'done' },
    { titre: d.statut_vente === 'Refusé' ? 'Refusé' : 'Acheté', sous: d.poids_reel ? `Pesé au centre : ${fmtKg(d.poids_reel)} · ${fmtJourLong(d.date_pesee)}` : 'Le centre de tri va le peser', etat: d.poids_reel ? 'done' : 'now' },
    { titre: d.destination === 'Fumier' ? 'Transformé en fumier' : 'Vendu', sous: d.statut_vente === 'Vendu' ? 'À un partenaire recycleur' : d.destination === 'Fumier' ? 'Pour les champs' : 'En attente de vente', etat: ['Vendu', 'Transformé'].includes(d.statut_vente) ? 'done' : achete ? 'now' : 'todo' },
  ]
})
const declarer = async () => {
  const ok = await run(() => api('/dechets', { method: 'POST', body: { ...f } }), 'Déchets déclarés : le centre de tri va les peser.')
  if (ok) { choisi.value = null; reload() }
}
</script>

<template>
  <PageHead eyebrow="Vente au centre de tri" title="Déclarer des déchets à vendre" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(300px, .8fr) minmax(0, 1.4fr)">
      <form class="card" @submit.prevent="declarer">
        <div class="alert gris"><UiIcon name="recycle" :size="16" />Mettez de côté ce qui se vend (bouteilles, ferraille, carton). Le centre de tri pèse le poids réel avant d’acheter.</div>
        <span class="lbl">Type de déchet</span>
        <button v-for="t in TYPES" :key="t" type="button" class="opt" :class="{ on: f.type_dechet === t }" @click="f.type_dechet = t"><UiWaste :type="t" :label="false" :size="34" /><b>{{ t }}</b><span class="radio"><UiIcon v-if="f.type_dechet === t" name="check" :size="12" /></span></button>
        <span class="lbl">Poids estimé</span>
        <div class="big-input"><button type="button" class="iconbtn" style="width: 46px; height: 56px" @click="pas(-1)"><UiIcon name="minus" :size="16" /></button><input v-model.number="f.poid_estime" type="number" min="1" step="1" required /><span class="muted">kg</span><button type="button" class="iconbtn" style="width: 46px; height: 56px" @click="pas(1)"><UiIcon name="plus" :size="16" /></button></div>
        <button class="btn p block lg" style="margin-top: auto" :disabled="busy"><UiIcon name="recycle" :size="16" />Déclarer {{ f.poid_estime }} kg de {{ f.type_dechet.toLowerCase() }}</button>
      </form>

      <div class="col" style="gap: 16px">
        <div class="card">
          <div class="row"><div><h2>Suivi de mes déchets</h2><p class="muted">Ce que vous avez déclaré, pesé puis vendu au centre de tri.</p></div><span class="chip right"><UiIcon name="calendar" :size="13" />{{ moisLabel(moisCle()).split(' ')[0] }}</span></div>
          <div class="tw"><table class="tbl"><thead><tr><th>Type</th><th>Poids estimé</th><th>Poids réel</th><th>Statut</th></tr></thead><tbody>
            <tr v-for="d in data" :key="d.id_dechet" class="click" :class="{ sel: choisi === d.id_dechet }" @click="choisi = d.id_dechet"><td><UiWaste :type="d.type_dechet" /></td><td>{{ fmtKg(d.poid_estime) }}</td><td>{{ d.poids_reel ? fmtKg(d.poids_reel) : 'À peser' }}</td><td><UiBadge :status="d.statut_vente" /></td></tr>
          </tbody></table></div>
          <p v-if="!data.length" class="empty">Aucun déchet déclaré pour l’instant.</p>
        </div>
        <div class="grid g2">
          <div class="suivi"><span class="eyebrow">Parcours du {{ courant ? courant.type_dechet.toLowerCase() : 'déchet' }} déclaré le {{ courant ? fmtDateCourte(courant.date_declaration) : '' }}</span><UiSteps :steps="parcours" /></div>
          <div class="card" style="background: var(--violet-doux); border-color: var(--violet-doux)"><UiIcon name="scale" :size="18" /><div style="margin-top: auto"><p class="muted">Pesé par le centre en {{ moisNom(moisCle()) }}</p><b style="font: 800 28px Fustat; color: var(--violet)">{{ fmtKg(kgMois) }}</b><p class="muted">{{ pesesMois.length }} lots sur {{ data.length }} déjà pesés</p></div></div>
        </div>
      </div>
    </div>
  </UiState>
</template>
