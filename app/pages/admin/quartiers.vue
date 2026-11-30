<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [quartiers, collecteurs] = await Promise.all([api('/quartiers/details'), api('/utilisateurs?role=collecteur')])
  return { quartiers, collecteurs }
})
const choisi = ref(null)
const recherche = ref('')
const ajout = ref(false)
const edition = ref(false)
const nouveau = reactive({ nom_quart: '', description: '' })
const desc = ref('')
const aAffecter = ref('')

const POS = [[22, 33], [47, 27], [60, 15], [84, 31], [66, 43], [39, 64], [14, 70], [48, 76], [62, 85]]
const liste = computed(() => (data.value?.quartiers || []).filter((q) => !recherche.value || q.nom_quart.toLowerCase().includes(recherche.value.toLowerCase())))
const courant = computed(() => data.value?.quartiers.find((q) => q.id_quart === choisi.value))
const points = computed(() => (data.value?.quartiers || []).map((q, i) => ({ id: q.id_quart, label: q.nom_quart, x: POS[i % POS.length][0], y: POS[i % POS.length][1], on: q.id_quart === choisi.value })))
watch(data, (d) => { if (d && !choisi.value && d.quartiers.length) choisir(d.quartiers[0].id_quart) })
const choisir = (id) => { choisi.value = id; edition.value = false; aAffecter.value = ''; desc.value = data.value?.quartiers.find((q) => q.id_quart === id)?.description || '' }
const choisiCollecteur = computed(() => data.value?.collecteurs.find((c) => c.profil_id === Number(aAffecter.value)))
const dejaAilleurs = computed(() => choisiCollecteur.value?.quartier && choisiCollecteur.value.quartier !== courant.value?.nom_quart ? choisiCollecteur.value : null)

const ajouter = async () => {
  const ok = await run(() => api('/quartiers', { method: 'POST', body: { ...nouveau } }), 'Quartier ajouté.')
  if (ok) { ajout.value = false; Object.assign(nouveau, { nom_quart: '', description: '' }); reload() }
}
const enregistrer = async () => {
  const ok = await run(() => api(`/quartiers/${courant.value.id_quart}`, { method: 'PUT', body: { nom_quart: courant.value.nom_quart, description: desc.value } }), 'Description enregistrée.')
  if (ok) { edition.value = false; reload() }
}
const supprimer = async () => {
  if (!confirm(`Supprimer le quartier ${courant.value.nom_quart} ?`)) return
  const ok = await run(() => api(`/quartiers/${courant.value.id_quart}`, { method: 'DELETE' }), 'Quartier supprimé.')
  if (ok) { choisi.value = null; reload() }
}
const affecter = async () => {
  const ok = await run(() => api('/affectations', { method: 'POST', body: { id_quart: courant.value.id_quart, id_collecteur: Number(aAffecter.value), date_: aujourdhui() } }), 'Collecteur affecté.')
  if (ok) { aAffecter.value = ''; reload() }
}
const retirer = async (c) => {
  const ok = await run(() => api(`/affectations/${c.id_collecteur}`, { method: 'DELETE' }), 'Collecteur retiré du quartier.')
  if (ok) reload()
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Gestion</span><h1>Quartiers et collecteurs</h1></div>
    <div class="acts"><span class="inp" style="width: 260px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Rechercher un quartier…" /></span><button class="btn p lg" @click="ajout = !ajout"><UiIcon name="plus" :size="16" />Ajouter un quartier</button></div>
  </div>

  <form v-if="ajout" class="card" @submit.prevent="ajouter">
    <h3>Nouveau quartier</h3>
    <div class="grid g2"><label class="field"><span>Nom</span><input v-model="nouveau.nom_quart" required /></label><label class="field"><span>Description</span><input v-model="nouveau.description" /></label></div>
    <div class="row"><button type="button" class="btn" @click="ajout = false">Annuler</button><button class="btn p" :disabled="busy">Ajouter</button></div>
  </form>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.5fr) minmax(310px, 1fr)">
      <div class="col" style="gap: 16px">
        <UiMap :points="points" :tag="`Lomé · ${data.quartiers.length} quartiers`" :min-height="250" @select="choisir" />
        <div class="card"><div class="tw"><table class="tbl"><thead><tr><th>Quartier</th><th>Clients</th><th>Collecteurs affectés</th><th>Prochain passage</th></tr></thead><tbody>
          <tr v-for="q in liste" :key="q.id_quart" class="click" :class="{ sel: choisi === q.id_quart }" @click="choisir(q.id_quart)">
            <td class="strong">{{ q.nom_quart }}</td><td>{{ q.clients }}</td>
            <td><span class="row"><UiAv v-for="c in q.collecteurs" :key="c.id_collecteur" :user="c" :size="24" />{{ q.collecteurs.map((c) => nomCourt(c)).join(', ') || '—' }}</span></td>
            <td>{{ q.prochain_passage ? fmtRelatif(q.prochain_passage) : '—' }}</td></tr>
        </tbody></table></div></div>
      </div>

      <div v-if="courant" class="card">
        <div class="row"><div><span class="eyebrow">Quartier</span><h2>{{ courant.nom_quart }}</h2></div>
          <span class="right row"><button class="iconbtn" title="Modifier la description" @click="edition = !edition"><UiIcon name="pencil" :size="15" /></button><button class="iconbtn" style="color: var(--rouge)" title="Supprimer" @click="supprimer"><UiIcon name="trash" :size="15" /></button></span></div>
        <span class="lbl">Description</span>
        <textarea v-if="edition" v-model="desc" /><p v-else class="suivi">{{ courant.description || 'Aucune description.' }}</p>
        <button v-if="edition" class="btn p sm" :disabled="busy" @click="enregistrer">Enregistrer</button>
        <div class="grid g3">
          <div class="suivi"><b style="font: 800 22px Fustat">{{ courant.clients }}</b><p class="muted">clients</p></div>
          <div class="suivi"><b style="font: 800 22px Fustat">{{ courant.collecteurs.length }}</b><p class="muted">collecteurs</p></div>
          <div class="suivi"><b style="font: 800 22px Fustat">{{ courant.taux_paiement }} %</b><p class="muted">ont payé ce mois</p></div>
        </div>
        <span class="lbl">Collecteurs affectés</span>
        <div v-for="c in courant.collecteurs" :key="c.id_collecteur" class="suivi row"><UiAv :user="c" :size="34" /><div><b>{{ nomCourt(c) }}</b><p class="muted"><span style="color: #E5B100">★</span> {{ c.moyenne ?? '—' }} · {{ c.avis }} avis</p></div><button class="btn sm right" style="color: var(--vert); border: 0; background: none" @click="retirer(c)">Retirer</button></div>
        <p v-if="!courant.collecteurs.length" class="muted">Aucun collecteur affecté.</p>
        <hr class="sep" />
        <span class="lbl">Affecter un collecteur</span>
        <select v-model="aAffecter"><option value="" disabled>Choisir un collecteur…</option><option v-for="c in data.collecteurs" :key="c.profil_id" :value="c.profil_id">{{ nomCourt(c) }} · {{ c.quartier ? 'aujourd’hui à ' + c.quartier : 'libre' }}</option></select>
        <div v-if="dejaAilleurs" class="alert jaune"><UiIcon name="alert" :size="16" /><span>{{ nomCourt(dejaAilleurs) }} est déjà affecté(e) à {{ dejaAilleurs.quartier }}. Un collecteur n’a qu’un quartier à la fois : il quittera {{ dejaAilleurs.quartier }} (RG-04).</span></div>
        <button class="btn p block" style="margin-top: auto" :disabled="busy || !aAffecter" @click="affecter"><UiIcon name="check" :size="15" />Affecter à {{ courant.nom_quart }}</button>
      </div>
    </div>
  </UiState>
</template>
