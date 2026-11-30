<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user, profilId } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const onglet = ref('ouverts')
const type = ref('')
const recherche = ref('')
const choisi = ref(null)

const OUVERTS = ['Signalé', 'En vérification', 'Confirmé']
const liste = computed(() => (data.value || []).filter((s) => (onglet.value === 'ouverts' ? OUVERTS.includes(s.statut_signal) : s.statut_signal === 'Signalé')
  && (!type.value || s.type_anomalie === type.value)
  && (!recherche.value || `${s.type_anomalie} ${s.client?.quartiers?.[0]?.nom_quart}`.toLowerCase().includes(recherche.value.toLowerCase()))))
const nb = (st) => (data.value || []).filter((s) => st.includes(s.statut_signal)).length
const resolus = computed(() => (data.value || []).filter((s) => s.statut_signal === 'Résolu' && memeMois(s.date_traite, moisCle())).length)
const courant = computed(() => (data.value || []).find((s) => s.id_signal === choisi.value))
watch(data, (d) => { if (d && !courant.value) { const p = d.find((s) => s.statut_signal === 'En vérification') || d.find((s) => OUVERTS.includes(s.statut_signal)); if (p) choisi.value = p.id_signal } })
const pins = computed(() => liste.value.map((s) => ({ id: s.id_signal, lat: s.latitude, lng: s.longitude, on: s.id_signal === choisi.value })))
const lieu = (s) => s?.client?.quartiers?.[0]?.nom_quart || '—'
const moi = computed(() => courant.value && Number(courant.value.id_controlleur) === Number(profilId.value))
const traiter = async () => {
  if (courant.value.statut_signal === 'Signalé') {
    const ok = await run(() => api(`/signalements/${courant.value.id_signal}/prendre-en-charge`, { method: 'PATCH' }), 'Signalement pris en charge.')
    if (!ok) return
  }
  await navigateTo(`/controleur/signalement/${courant.value.id_signal}`)
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">{{ fmtEntete(new Date()) }}</span><h1>Bonjour, {{ user?.prenom_utilisateur }}</h1></div>
    <div class="acts"><span class="inp" style="width: 260px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Quartier, type…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="alert" :size="18" /></span><b>À vérifier</b></div><div class="big">{{ nb(['Signalé']) }}</div><p class="muted">Signalés, pas encore vus</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--orange-doux); color: var(--orange)"><UiIcon name="clock" :size="18" /></span><b>En vérification</b></div><div class="big">{{ nb(['En vérification']) }}</div><p class="muted">{{ data.filter((s) => s.statut_signal === 'En vérification').map((s) => s.type_anomalie + ' à ' + lieu(s)).join(', ') || 'Aucun' }}</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--rouge-doux); color: var(--rouge)"><UiIcon name="x" :size="18" /></span><b>Confirmés</b></div><div class="big">{{ nb(['Confirmé']) }}</div><p class="muted">En attente d’intervention</p></div>
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="check" :size="18" /></span><b>Résolus en {{ moisNom(moisCle()) }}</b></div><div class="big">{{ resolus }}</div><p class="muted">Voies de nouveau propres</p></div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(280px, .8fr) minmax(0, 1.5fr)">
      <div class="card">
        <div class="row wrap"><UiTabs v-model="onglet" :items="[{ key: 'ouverts', label: 'Ouverts', count: nb(OUVERTS) }, { key: 'signales', label: 'Signalés', count: nb(['Signalé']) }]" />
          <select v-model="type" class="right" style="width: 120px; height: 36px"><option value="">Type</option><option v-for="a in ANOMALIES" :key="a.nom">{{ a.nom }}</option></select></div>
        <button v-for="s in liste" :key="s.id_signal" type="button" class="opt" :class="{ on: choisi === s.id_signal }" @click="choisi = s.id_signal">
          <span class="wi" :style="{ background: s.statut_signal === 'Confirmé' ? 'var(--rouge-doux)' : 'var(--jaune-doux)', color: s.statut_signal === 'Confirmé' ? 'var(--rouge)' : '#8a6a00', width: '34px', height: '34px' }"><UiIcon :name="anomalieIcon(s.type_anomalie)" :size="16" /></span>
          <div class="grow"><b>{{ s.type_anomalie }}</b><p class="muted">{{ lieu(s) }} · {{ fmtRelatif(s.date_signal) }}</p></div><UiBadge :status="s.statut_signal" />
        </button>
        <p v-if="!liste.length" class="empty">Aucun signalement.</p>
      </div>

      <div class="col" style="gap: 16px">
        <UiMap :pins="pins" :tag="`Lomé · ${nb(OUVERTS)} signalements ouverts`" :min-height="300" @select="(id) => (choisi = id)" />
        <div v-if="courant" class="card">
          <div class="row"><span class="wi" style="background: var(--orange-doux); color: var(--orange); width: 40px; height: 40px"><UiIcon :name="anomalieIcon(courant.type_anomalie)" :size="18" /></span>
            <div class="grow"><h3>{{ courant.type_anomalie }} · {{ lieu(courant) }}</h3><p class="muted">Signalé par {{ nomCourt(courant.client?.utilisateur) }} le {{ fmtJour(courant.date_signal) }}{{ courant.date_prise ? ' · pris en charge le ' + fmtJour(courant.date_prise) : '' }}</p></div><UiBadge :status="courant.statut_signal" /></div>
          <div class="grid g-main" style="grid-template-columns: 1.6fr 1fr">
            <div class="suivi"><span class="eyebrow">Description du client</span><p>{{ courant.description || 'Pas de description.' }}</p></div>
            <div class="suivi"><span class="eyebrow">Position</span><b>{{ fmtNum(courant.latitude, 4) }} · {{ fmtNum(courant.longitude, 4) }}</b><p class="muted">latitude · longitude</p></div>
          </div>
          <div class="row" style="justify-content: flex-end"><button v-if="['Signalé', 'En vérification', 'Confirmé'].includes(courant.statut_signal) && (courant.statut_signal === 'Signalé' || moi)" class="btn p lg" :disabled="busy" @click="traiter">Traiter ce signalement<UiIcon name="arrowR" :size="16" /></button></div>
        </div>
      </div>
    </div>
  </UiState>
</template>
