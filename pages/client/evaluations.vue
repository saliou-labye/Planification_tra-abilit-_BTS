<script setup>
definePageMeta({ layout: 'dashboard', title: 'Noter un collecteur' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/collectes'))
// On ne peut noter que le collecteur d'une collecte effectuée ou réceptionnée
const terminees = computed(() => (data.value || []).filter((c) => ['Effectuée', 'Réceptionnée'].includes(c.statut_collec)))
const f = reactive({ id_collecteur: '', note_obte: 0, commentaire: '' })

const envoyer = async () => {
  if (!f.note_obte) return useToast().err('Choisissez une note.')
  const ok = await run(() => api('/evaluations', { method: 'POST', body: { ...f, commentaire: f.commentaire || null } }), 'Merci pour votre avis !')
  if (ok) { f.note_obte = 0; f.commentaire = '' }
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="Comment s’est passée la collecte ?" sub="Votre avis aide à améliorer le service.">
      <div v-if="!terminees.length" class="empty">Aucune collecte terminée dans votre quartier pour le moment.</div>
      <form v-else class="form" style="max-width: 520px" @submit.prevent="envoyer">
        <label class="field">
          <span>Collecteur</span>
          <select v-model="f.id_collecteur" required>
            <option value="" disabled>Choisir…</option>
            <option v-for="c in terminees" :key="c.id_collect" :value="c.id_collecteur">{{ nomComplet(c.collecteur?.utilisateur) }} · {{ fmtDate(c.date_prevue) }}</option>
          </select>
        </label>
        <div class="field"><span>Note</span><UiStars v-model="f.note_obte" editable /></div>
        <label class="field"><span>Commentaire</span><textarea v-model="f.commentaire" /></label>
        <button class="btn p" :disabled="busy">Envoyer mon avis</button>
      </form>
    </UiCard>
  </UiState>
</template>