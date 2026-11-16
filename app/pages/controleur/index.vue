<script setup>
definePageMeta({ layout: 'dashboard', title: 'Signalements à traiter' })
const api = useApi()
const { profilId } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const ouverts = computed(() => (data.value || []).filter((s) => !['Rejeté', 'Résolu'].includes(s.statut_signal)))
const choisi = ref(null)
const courant = computed(() => ouverts.value.find((s) => s.id_signal === choisi.value) || ouverts.value[0])
const monDossier = computed(() => courant.value?.id_controlleur === profilId.value)

const agir = async (s, url, body, msg) => {
  const ok = await run(() => api(`/signalements/${s.id_signal}/${url}`, { method: 'PATCH', body }), msg)
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g3">
      <UiStat label="À traiter" :value="ouverts.filter((s) => s.statut_signal === 'Signalé').length" />
      <UiStat label="En vérification" :value="ouverts.filter((s) => s.statut_signal === 'En vérification').length" />
      <UiStat label="Confirmés" :value="ouverts.filter((s) => s.statut_signal === 'Confirmé').length" />
    </div>
    <div class="grid g2">
      <UiCard title="Signalements ouverts">
        <button v-for="s in ouverts" :key="s.id_signal" class="pick" :class="{ on: courant?.id_signal === s.id_signal }" @click="choisi = s.id_signal">
          <div class="row"><b>{{ s.type_anomalie }}</b><UiBadge class="right" :status="s.statut_signal" /></div>
          <span class="muted">Signalé par {{ nomComplet(s.client?.utilisateur) }}</span>
        </button>
        <div v-if="!ouverts.length" class="empty">Aucun signalement à traiter.</div>
      </UiCard>
      <UiCard v-if="courant" title="Traiter le signalement">
        <UiMap :lat="courant.latitude" :lng="courant.longitude" />
        <p><b>{{ courant.type_anomalie }}</b></p>
        <p class="muted">Position : {{ courant.latitude }}, {{ courant.longitude }}</p>
        <div class="row">
          <button v-if="courant.statut_signal === 'Signalé'" class="btn p" :disabled="busy" @click="agir(courant, 'prendre-en-charge', {}, 'Signalement pris en charge.')">Prendre en charge</button>
          <template v-else-if="courant.statut_signal === 'En vérification' && monDossier">
            <button class="btn p" :disabled="busy" @click="agir(courant, 'statut', { statut: 'Confirmé' }, 'Signalement confirmé.')">Confirmer</button>
            <button class="btn r" :disabled="busy" @click="agir(courant, 'statut', { statut: 'Rejeté' }, 'Signalement rejeté.')">Rejeter</button>
          </template>
          <button v-else-if="courant.statut_signal === 'Confirmé' && monDossier" class="btn d" :disabled="busy" @click="agir(courant, 'statut', { statut: 'Résolu' }, 'Signalement résolu.')">Marquer comme résolu</button>
          <p v-else class="muted">Ce signalement est suivi par un autre contrôleur.</p>
        </div>
      </UiCard>
    </div>
  </UiState>
</template>