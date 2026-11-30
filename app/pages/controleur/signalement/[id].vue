<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const { profilId } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => (await api('/signalements')).find((s) => s.id_signal === Number(route.params.id)) || null)
const choix = ref('Confirmé')
const note = ref('')
watch(data, (s) => { if (s) { choix.value = s.statut_signal === 'Confirmé' ? 'Résolu' : 'Confirmé'; note.value = s.note_controleur || '' } })

const OPTIONS = [
  { s: 'Confirmé', t: 'Le problème existe : il faut une intervention.', actif: (s) => s.statut_signal === 'En vérification' },
  { s: 'Rejeté', t: 'Rien trouvé sur place, ou déjà réglé.', actif: (s) => s.statut_signal === 'En vérification' },
  { s: 'Résolu', t: 'Possible seulement après « Confirmé », quand la voie est propre.', actif: (s) => s.statut_signal === 'Confirmé' },
]
const moi = computed(() => data.value && Number(data.value.id_controlleur) === Number(profilId.value))
const etapes = computed(() => {
  const s = data.value
  if (!s) return []
  const rang = { 'Signalé': 0, 'En vérification': 1, 'Confirmé': 2, 'Rejeté': 2, 'Résolu': 3 }[s.statut_signal]
  return [
    { titre: 'Signalé', sous: `Par ${nomCourt(s.client?.utilisateur)} · ${fmtJour(s.date_signal)}`, etat: 'done' },
    { titre: 'En vérification', sous: s.date_prise ? `Pris en charge · ${fmtJourLong(s.date_prise)}` : 'Dès la prise en charge', etat: rang >= 2 ? 'done' : rang === 1 ? 'now' : 'todo' },
    { titre: 'Confirmé ou rejeté', sous: rang >= 2 ? `Constat du ${fmtJour(s.date_traite)}` : 'Votre constat d’aujourd’hui', etat: rang >= 3 ? 'done' : rang === 2 ? 'done' : 'todo' },
    { titre: 'Résolu', sous: 'Quand la voie est propre', etat: rang === 3 ? 'done' : 'todo' },
  ]
})
const enregistrer = async () => {
  const ok = await run(() => api(`/signalements/${data.value.id_signal}/statut`, { method: 'PATCH', body: { statut: choix.value, note_controleur: note.value || null } }), `Signalement : ${choix.value}.`)
  if (ok) await navigateTo('/controleur')
}
</script>

<template>
  <PageHead eyebrow="Signalements" title="Traiter le signalement"><NuxtLink to="/controleur" class="btn"><UiIcon name="arrowR" :size="15" style="transform: scaleX(-1)" />Retour à la liste</NuxtLink></PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div v-if="!data" class="card"><p class="empty">Ce signalement est introuvable.</p></div>
    <div v-else class="grid g-side" style="grid-template-columns: 340px minmax(0, 1fr)">
      <div class="card">
        <div class="row"><div><span class="eyebrow">Signalement</span><h2>{{ data.type_anomalie }}</h2></div><UiBadge class="right" :status="data.statut_signal" /></div>
        <UiMap :pins="[{ id: data.id_signal, lat: data.latitude, lng: data.longitude, on: true }]" :min-height="170" />
        <div class="chip" style="align-self: flex-start"><UiIcon name="pin" :size="13" />{{ fmtNum(data.latitude, 4) }} · {{ fmtNum(data.longitude, 4) }} <span class="muted">latitude · longitude</span></div>
        <div class="row"><UiIcon name="alert" :size="15" /><span class="muted">Type</span><b class="right">{{ data.type_anomalie }}</b></div>
        <div class="row"><UiIcon name="building" :size="15" /><span class="muted">Lieu</span><b class="right">{{ data.client?.quartiers?.[0]?.nom_quart || '—' }}</b></div>
        <div class="row"><UiIcon name="user" :size="15" /><span class="muted">Signalé par</span><b class="right">{{ nomCourt(data.client?.utilisateur) }} · {{ fmtJour(data.date_signal) }}</b></div>
        <div class="row"><UiIcon name="shield" :size="15" /><span class="muted">Contrôleur</span><b class="right">{{ data.controlleur ? nomCourt(data.controlleur.utilisateur) + (moi ? ' (vous)' : '') : '—' }}</b></div>
        <div class="suivi"><span class="eyebrow">Description du client</span><p>{{ data.description || 'Pas de description.' }}</p></div>
      </div>

      <div class="card">
        <template v-if="moi && ['En vérification', 'Confirmé'].includes(data.statut_signal)">
          <div class="alert orange"><UiIcon name="clock" :size="16" /><div><b>{{ data.statut_signal }} depuis le {{ fmtJourLong(data.date_prise) }}</b><p>Vous êtes le contrôleur responsable de ce signalement.</p></div></div>
          <h2 style="font-size: 20px">Qu’avez-vous constaté sur place ?</h2>
          <div class="grid g3">
            <button v-for="o in OPTIONS" :key="o.s" type="button" class="opt" :class="{ on: choix === o.s && o.actif(data), off: !o.actif(data) }" style="flex-direction: column; align-items: flex-start; position: relative" :disabled="!o.actif(data)" @click="choix = o.s">
              <UiBadge :status="o.s" /><span class="muted">{{ o.t }}</span><span class="radio" style="position: absolute; right: 10px; top: 10px"><UiIcon v-if="choix === o.s && o.actif(data)" name="check" :size="12" /></span></button>
          </div>
          <label class="field"><span>Note pour l’agence (facultatif)</span><textarea v-model="note" /></label>
        </template>
        <div v-else class="alert gris"><UiIcon name="info" :size="16" />{{ data.statut_signal === 'Signalé' ? 'Ce signalement n’est pas encore pris en charge : prenez-le en charge depuis la liste.' : 'Ce signalement est traité ou suivi par un autre contrôleur.' }}</div>
        <div class="suivi"><span class="eyebrow">Les étapes du signalement</span><UiSteps :steps="etapes" /></div>
        <div v-if="moi && ['En vérification', 'Confirmé'].includes(data.statut_signal)" class="row" style="justify-content: flex-end; margin-top: auto"><NuxtLink to="/controleur" class="btn">Annuler</NuxtLink><button class="btn p" :disabled="busy" @click="enregistrer"><UiIcon name="check" :size="15" />Enregistrer : {{ choix }}</button></div>
      </div>
    </div>
  </UiState>
</template>
