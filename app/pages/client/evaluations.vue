<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [collectes, ev, me] = await Promise.all([api('/collectes'), api('/evaluations'), api('/me')])
  return { collectes, ev, quartier: me.quartier }
})
const f = reactive({ id_collect: '', note_obte: 0, commentaire: '' })
const LIBELLE = ['', 'Très décevant', 'Décevant', 'Correct', 'Très bien', 'Excellent']

const dejaNotees = computed(() => (data.value?.ev.evaluations || []).map((e) => e.id_collect))
const aNoter = computed(() => (data.value?.collectes || []).filter((c) => ['Effectuée', 'Réceptionnée'].includes(c.statut_collec) && !dejaNotees.value.includes(c.id_collect)).sort((a, b) => b.date_prevue.localeCompare(a.date_prevue)))
watch(aNoter, (l) => { if (l.length && !l.some((c) => c.id_collect === f.id_collect)) f.id_collect = l[0].id_collect })
const courante = computed(() => aNoter.value.find((c) => c.id_collect === f.id_collect))
const stats = computed(() => data.value?.ev.moyennes_collecteurs?.[courante.value?.id_collecteur])
const envoyer = async () => {
  if (!f.note_obte) return useToast().err('Choisissez une note de 1 à 5.')
  const ok = await run(() => api('/evaluations', { method: 'POST', body: { ...f, commentaire: f.commentaire || null } }), 'Merci pour votre note !')
  if (ok) { Object.assign(f, { id_collect: '', note_obte: 0, commentaire: '' }); reload() }
}
</script>

<template>
  <PageHead eyebrow="Avis" title="Noter la collecte" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.8fr) minmax(260px, 1fr)">
      <div class="card" style="align-items: center; text-align: center; padding: 34px">
        <template v-if="courante">
          <UiAv :user="courante.collecteur?.utilisateur" :size="84" />
          <h2>{{ nomCourt(courante.collecteur?.utilisateur) }}</h2><p class="muted">Collecteur du quartier {{ data.quartier?.nom_quart }}</p>
          <div v-if="aNoter.length > 1" class="row wrap" style="justify-content: center"><button v-for="c in aNoter" :key="c.id_collect" type="button" class="chip" :class="{ on: f.id_collect === c.id_collect }" @click="f.id_collect = c.id_collect">{{ fmtJour(c.date_prevue) }}</button></div>
          <span class="chip"><UiIcon name="truck" :size="13" />Collecte du {{ fmtJourLong(courante.date_prevue) }} · {{ plaque(courante.vehicule?.immatriculation).pays }} {{ plaque(courante.vehicule?.immatriculation).numero }}</span>
          <h2 style="font-size: 26px; margin-top: 10px">Comment s’est passée la collecte ?</h2>
          <UiStars v-model="f.note_obte" editable :size="38" />
          <b v-if="f.note_obte" style="color: #a3780a">{{ f.note_obte }} sur 5 · {{ LIBELLE[f.note_obte] }}</b>
          <label class="field" style="width: 100%; max-width: 440px; text-align: left"><span>Votre commentaire (facultatif)</span><textarea v-model="f.commentaire" /></label>
          <div class="row"><button class="btn" @click="f.note_obte = 0; f.commentaire = ''">Plus tard</button><button class="btn p" :disabled="busy" @click="envoyer"><UiIcon name="star" :size="15" />Envoyer ma note</button></div>
          <p class="muted">Vous pouvez noter le collecteur de votre quartier, de 1 à 5.</p>
        </template>
        <p v-else class="empty">Rien à noter pour le moment. Vous pourrez donner votre avis après la prochaine collecte.</p>
      </div>

      <div class="card">
        <h3>Mes notes précédentes</h3>
        <div v-for="e in data.ev.evaluations" :key="e.id_evalu" class="col" style="gap: 2px"><div class="row"><b>{{ fmtJour(e.date_evalue) }}</b><span class="right"><UiStars :model-value="Number(e.note_obte)" :size="12" /></span></div><p v-if="e.commentaire" class="muted">« {{ e.commentaire }} »</p><hr class="sep" /></div>
        <p v-if="!data.ev.evaluations.length" class="empty">Aucune note pour le moment.</p>
        <div v-if="stats" class="alert jaune" style="margin-top: auto"><UiIcon name="star" :size="16" /><span>Moyenne de {{ nomCourt(courante.collecteur?.utilisateur) }} : <b>{{ fmtNum(stats.moyenne, 1) }} sur 5</b> · {{ stats.total }} avis des habitants de {{ data.quartier?.nom_quart }}</span></div>
      </div>
    </div>
  </UiState>
</template>
