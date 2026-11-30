<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [vehicules, collectes] = await Promise.all([api('/vehicules'), api('/collectes')])
  return { vehicules, collectes }
})
const onglet = ref('tous')
const recherche = ref('')
const edition = ref(null)
const f = reactive({ immatriculation: '', type_vehicule: 'Camion benne' })

const duJour = computed(() => (data.value?.collectes || []).filter((c) => estAujourdhui(c.date_prevue)))
const duMois = (id) => (data.value?.collectes || []).filter((c) => c.id_vehicu === id && memeMois(c.date_prevue, moisCle())).length
const aujourd = (id) => duJour.value.find((c) => c.id_vehicu === id)
const camions = computed(() => (data.value?.vehicules || []).filter((v) => v.type_vehicule !== 'Tricycle'))
const tricycles = computed(() => (data.value?.vehicules || []).filter((v) => v.type_vehicule === 'Tricycle'))
const liste = computed(() => (data.value?.vehicules || []).filter((v) => (onglet.value === 'tous' || (onglet.value === 'camions') === (v.type_vehicule !== 'Tricycle')) && (!recherche.value || v.immatriculation.toLowerCase().includes(recherche.value.toLowerCase().replace(/ /g, '-')))))
const enTournee = computed(() => duJour.value.filter((c) => c.statut_collec === 'En cours'))
const prevus = computed(() => duJour.value.filter((c) => c.statut_collec === 'Planifiée'))
const libres = computed(() => (data.value?.vehicules || []).filter((v) => !aujourd(v.id_vehicu)))
const normaliser = (s) => s.trim().toUpperCase().replace(/\s+/g, '-')

const modifier = (v) => { edition.value = v.id_vehicu; Object.assign(f, { immatriculation: `${plaque(v.immatriculation).pays} ${plaque(v.immatriculation).numero}`, type_vehicule: v.type_vehicule }) }
const annuler = () => { edition.value = null; Object.assign(f, { immatriculation: '', type_vehicule: 'Camion benne' }) }
const enregistrer = async () => {
  const corps = { immatriculation: normaliser(f.immatriculation), type_vehicule: f.type_vehicule }
  const ok = edition.value
    ? await run(() => api(`/vehicules/${edition.value}`, { method: 'PUT', body: corps }), 'Véhicule modifié.')
    : await run(() => api('/vehicules', { method: 'POST', body: corps }), 'Véhicule ajouté.')
  if (ok) { annuler(); reload() }
}
const supprimer = async (v) => {
  if (!confirm(`Supprimer le véhicule ${v.immatriculation} ?`)) return
  const ok = await run(() => api(`/vehicules/${v.id_vehicu}`, { method: 'DELETE' }), 'Véhicule supprimé.')
  if (ok) reload()
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Gestion</span><h1>Véhicules</h1></div>
    <div class="acts"><span class="inp" style="width: 260px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Immatriculation…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="truck" :size="18" /></span><b>Véhicules</b></div><div class="big">{{ data.vehicules.length }}</div><p class="muted">{{ camions.length }} camions bennes, {{ tricycles.length }} tricycles</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--orange-doux); color: var(--orange)"><UiIcon name="route" :size="18" /></span><b>En tournée</b></div><div class="big">{{ enTournee.length }}</div><p class="muted">{{ enTournee.map((c) => `N° ${c.id_collect} à ${c.quartier?.nom_quart}`).join(', ') || 'Aucune tournée en cours' }}</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="calendar" :size="18" /></span><b>Encore prévus aujourd’hui</b></div><div class="big">{{ prevus.length }}</div><p class="muted">{{ prevus.map((c) => c.quartier?.nom_quart).join(' et ') || '—' }}</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--gris-doux)"><UiIcon name="check" :size="18" /></span><b>Libres aujourd’hui</b></div><div class="big">{{ libres.length }}</div><p class="muted">{{ libres.slice(0, 2).map((v) => plaque(v.immatriculation).pays + ' ' + plaque(v.immatriculation).numero).join(' et ') || '—' }}</p></div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr)">
      <div class="card">
        <div class="row wrap"><div><h2>Le parc</h2><p class="muted">Le statut d’aujourd’hui vient des collectes : rien à saisir.</p></div>
          <span class="right"><UiTabs v-model="onglet" :items="[{ key: 'tous', label: 'Tous', count: data.vehicules.length }, { key: 'camions', label: 'Camions', count: camions.length }, { key: 'tricycles', label: 'Tricycles', count: tricycles.length }]" /></span></div>
        <div class="tw"><table class="tbl"><thead><tr><th>Immatriculation</th><th>Type</th><th>Ce mois-ci</th><th>Aujourd’hui</th><th /></tr></thead><tbody>
          <tr v-for="v in liste" :key="v.id_vehicu">
            <td><UiPlaque :immat="v.immatriculation" /></td>
            <td><span class="row"><UiTruck :width="46" :tricycle="v.type_vehicule === 'Tricycle'" color="#147A46" />{{ v.type_vehicule }}</span></td><td class="strong">{{ duMois(v.id_vehicu) }}</td>
            <td><span v-if="aujourd(v.id_vehicu)" class="badge" :class="STATUT_STYLE[aujourd(v.id_vehicu).statut_collec]"><i />N° {{ aujourd(v.id_vehicu).id_collect }} · {{ aujourd(v.id_vehicu).statut_collec.toLowerCase() }}</span><span v-else class="badge b-gris">Libre</span></td>
            <td><span class="row"><button class="iconbtn" @click="modifier(v)"><UiIcon name="pencil" :size="14" /></button><button class="iconbtn" @click="supprimer(v)"><UiIcon name="trash" :size="14" /></button></span></td></tr>
        </tbody></table></div>
      </div>

      <form class="card" @submit.prevent="enregistrer">
        <div><span class="eyebrow">{{ edition ? 'Modifier' : 'Nouveau' }}</span><h2>{{ edition ? 'Modifier le véhicule' : 'Ajouter un véhicule' }}</h2></div>
        <label class="field"><span>Immatriculation</span><span class="inp"><UiIcon name="truck" :size="16" /><input v-model="f.immatriculation" placeholder="TG 6118 BL" required /></span><span class="hint">Comme sur la plaque : TG, 4 chiffres, 2 lettres.</span></label>
        <div><span class="lbl">Type de véhicule</span>
          <div class="grid g2" style="margin-top: 6px">
            <button type="button" class="opt" :class="{ on: f.type_vehicule === 'Camion benne' }" style="flex-direction: column" @click="f.type_vehicule = 'Camion benne'"><UiTruck :width="80" color="#147A46" /><b>Camion benne</b><span class="muted">Rues larges</span></button>
            <button type="button" class="opt" :class="{ on: f.type_vehicule === 'Tricycle' }" style="flex-direction: column" @click="f.type_vehicule = 'Tricycle'"><UiTruck :width="80" tricycle color="#147A46" /><b>Tricycle</b><span class="muted">Rues étroites</span></button>
          </div></div>
        <div class="alert gris"><UiIcon name="calendar" :size="16" />Un véhicule ne fait qu’une collecte par date (RG-06).</div>
        <div class="alert gris"><UiIcon name="lock" :size="16" />Un véhicule déjà utilisé ne se supprime pas : l’historique des collectes doit rester complet.</div>
        <div class="row" style="margin-top: auto"><button type="button" class="btn grow" @click="annuler">Annuler</button><button class="btn p grow" :disabled="busy"><UiIcon :name="edition ? 'check' : 'plus'" :size="15" />{{ edition ? 'Enregistrer' : 'Ajouter' }}</button></div>
      </form>
    </div>
  </UiState>
</template>
