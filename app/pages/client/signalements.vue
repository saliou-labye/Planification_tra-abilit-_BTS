<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const toast = useToast()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const f = reactive({ type_anomalie: 'Dépôt sauvage', latitude: 6.1375, longitude: 1.2123, description: '' })
const place = (p) => { f.latitude = p.lat; f.longitude = p.lng }
const maPosition = () => {
  if (!navigator.geolocation) return toast.err('La géolocalisation n’est pas disponible.')
  navigator.geolocation.getCurrentPosition((p) => { f.latitude = +p.coords.latitude.toFixed(6); f.longitude = +p.coords.longitude.toFixed(6) }, () => toast.err('Position refusée ou indisponible.'))
}
const envoyer = async () => {
  const ok = await run(() => api('/signalements', { method: 'POST', body: { ...f, description: f.description || null } }), 'Signalement envoyé : un contrôleur va vérifier.')
  if (ok) { f.description = ''; reload() }
}
</script>

<template>
  <PageHead eyebrow="Voie publique" title="Signaler une voie polluée" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(300px, .9fr) minmax(0, 1.3fr)">
      <form class="card" @submit.prevent="envoyer">
        <p class="muted">Une voie publique polluée ou en panne ? Placez un repère sur la carte : un contrôleur de l’agence viendra vérifier.</p>
        <span class="lbl">Type d’anomalie</span>
        <div class="row wrap"><button v-for="a in ANOMALIES" :key="a.nom" type="button" class="chip" :class="{ on: f.type_anomalie === a.nom }" @click="f.type_anomalie = a.nom"><UiIcon :name="a.icon" :size="13" />{{ a.nom }}</button></div>
        <span class="lbl">Position</span>
        <div class="grid g2">
          <span class="inp"><UiIcon name="pin" :size="15" /><input v-model.number="f.latitude" type="number" step="any" required /></span>
          <span class="inp"><UiIcon name="pin" :size="15" /><input v-model.number="f.longitude" type="number" step="any" required /></span>
        </div>
        <p class="hint">Latitude et longitude, remplies quand vous touchez la carte.</p>
        <button type="button" class="btn block" @click="maPosition"><UiIcon name="cross" :size="15" />Utiliser ma position</button>
        <label class="field"><span>Description</span><textarea v-model="f.description" maxlength="1000" placeholder="Précisez le lieu exact, la gravité…" /></label>
        <button class="btn p block lg" style="margin-top: auto" :disabled="busy"><UiIcon name="alert" :size="16" />Envoyer le signalement</button>
      </form>

      <div class="col" style="gap: 16px">
        <UiMap tag="Touchez la carte pour placer le repère" :marker="{ lat: f.latitude, lng: f.longitude }" pick zoom :min-height="360" @pick="place" />
        <div class="card"><h3>Mes signalements</h3>
          <div v-for="s in data" :key="s.id_signal" class="row"><span class="wi" :style="{ background: s.statut_signal === 'Résolu' ? 'var(--vert-doux)' : 'var(--jaune-doux)', color: s.statut_signal === 'Résolu' ? 'var(--vert)' : '#8a6a00', width: '36px', height: '36px' }"><UiIcon :name="anomalieIcon(s.type_anomalie)" :size="16" /></span>
            <div class="grow"><b>{{ s.type_anomalie }}{{ s.description ? ' · ' + s.description.slice(0, 28) + (s.description.length > 28 ? '…' : '') : '' }}</b><p class="muted">{{ fmtJourLong(s.date_signal) }}</p></div><UiBadge :status="s.statut_signal" /></div>
          <p v-if="!data.length" class="empty">Aucun signalement.</p></div>
      </div>
    </div>
  </UiState>
</template>
