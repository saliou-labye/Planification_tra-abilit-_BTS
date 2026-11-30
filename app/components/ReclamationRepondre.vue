<script setup>
/** Une réclamation avec son formulaire de réponse (administrateur, RF-65). */
const props = defineProps({ r: { type: Object, required: true } })
const emit = defineEmits(['saved'])
const api = useApi()
const { busy, run } = useAction()

const f = reactive({ reponse: props.r.reponse || '', statut: props.r.statut })

const enregistrer = async () => {
  const ok = await run(
    () => api(`/reclamations/${props.r.id_reclam}`, { method: 'PATCH', body: { statut: f.statut, reponse: f.reponse || null } }),
    'Réclamation mise à jour.',
  )
  if (ok) emit('saved')
}
</script>

<template>
  <div class="stack">
    <div class="row">
      <b>{{ nomComplet(r.client?.utilisateur) }}</b>
      <span class="muted">{{ fmtDate(r.date_soumi) }}</span>
      <UiBadge class="right" :status="r.statut" />
    </div>
    <p>{{ r.description }}</p>
    <p v-if="r.collecte" class="muted">Collecte du {{ fmtDate(r.collecte.date_prevue) }}
      · <NuxtLink :to="`/admin/collectes/${r.collecte.id_collect}`"><u>voir le suivi</u></NuxtLink></p>
    <form class="form" @submit.prevent="enregistrer">
      <label class="field"><span>Réponse de l’agence</span><textarea v-model="f.reponse" placeholder="Écrivez votre réponse au client…" /></label>
      <div class="row">
        <select v-model="f.statut" class="btn sm" aria-label="Statut">
          <option v-for="s in ['Ouverte', 'En traitement', 'Clôturée']" :key="s">{{ s }}</option>
        </select>
        <button class="btn p sm" :disabled="busy">Enregistrer</button>
      </div>
    </form>
    <hr class="sep" />
  </div>
</template>
