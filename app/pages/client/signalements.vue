<script setup>
definePageMeta({ layout: 'dashboard', title: 'Signaler une anomalie' })
const api = useApi()
const toast = useToast()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const f = reactive({ type_anomalie: ANOMALIES[0], latitude: 6.1319, longitude: 1.2228 }) // Lomé par défaut

const maPosition = () => {
  if (!navigator.geolocation) return toast.err('La géolocalisation n’est pas disponible.')
  navigator.geolocation.getCurrentPosition(
    (p) => { f.latitude = +p.coords.latitude.toFixed(6); f.longitude = +p.coords.longitude.toFixed(6) },
    () => toast.err('Position refusée ou indisponible.'),
  )
}
const envoyer = async () => {
  const ok = await run(() => api('/signalements', { method: 'POST', body: { ...f } }), 'Signalement envoyé.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g2">
      <UiCard title="Nouveau signalement">
        <form class="form" @submit.prevent="envoyer">
          <label class="field"><span>Type d’anomalie</span><select v-model="f.type_anomalie"><option v-for="a in ANOMALIES" :key="a">{{ a }}</option></select></label>
          <div class="grid g2">
            <label class="field"><span>Latitude</span><input v-model.number="f.latitude" type="number" step="any" required /></label>
            <label class="field"><span>Longitude</span><input v-model.number="f.longitude" type="number" step="any" required /></label>
          </div>
          <UiMap :lat="f.latitude" :lng="f.longitude" />
          <div class="row">
            <button type="button" class="btn" @click="maPosition">Utiliser ma position</button>
            <button class="btn p" :disabled="busy">Envoyer le signalement</button>
          </div>
        </form>
      </UiCard>
      <UiCard title="Mes signalements">
        <UiTable :columns="[{ key: 'type_anomalie', label: 'Anomalie' }, { key: 'statut_signal', label: 'Statut' }]" :rows="data" empty="Aucun signalement.">
          <template #cell-statut_signal="{ value }"><UiBadge :status="value" /></template>
        </UiTable>
      </UiCard>
    </div>
  </UiState>
</template>