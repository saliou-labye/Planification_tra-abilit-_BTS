<script setup>
definePageMeta({ layout: 'dashboard', title: 'Affectations des collecteurs' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({
  affectations: await api('/affectations'), quartiers: await api('/quartiers'), utilisateurs: await api('/utilisateurs'),
}))
const collecteurs = computed(() => (data.value?.utilisateurs || []).filter((u) => u.role === 'collecteur'))
const f = reactive({ id_quart: '', id_collecteur: '', date_: today() })

const affecter = async () => {
  const ok = await run(() => api('/affectations', { method: 'POST', body: { ...f } }), 'Affectation enregistrée.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Historique des affectations" sub="La plus récente de chaque collecteur fait foi.">
        <UiTable :columns="[{ key: 'date_', label: 'Depuis le' }, { key: 'nom', label: 'Collecteur' }, { key: 'nom_quart', label: 'Quartier' }]" :rows="data.affectations.map((a) => ({ ...a, nom: a.prenom_utilisateur + ' ' + a.nom_utilisateur }))" empty="Aucune affectation.">
          <template #cell-date_="{ value }">{{ fmtDate(value) }}</template>
        </UiTable>
      </UiCard>
      <UiCard title="Affecter un collecteur">
        <form class="form" @submit.prevent="affecter">
          <label class="field"><span>Collecteur</span><select v-model="f.id_collecteur" required><option value="" disabled>Choisir…</option><option v-for="u in collecteurs" :key="u.profil_id" :value="u.profil_id">{{ nomComplet(u) }}</option></select></label>
          <label class="field"><span>Quartier</span><select v-model="f.id_quart" required><option value="" disabled>Choisir…</option><option v-for="q in data.quartiers" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }}</option></select></label>
          <label class="field"><span>À partir du</span><input v-model="f.date_" type="date" required /></label>
          <button class="btn p" :disabled="busy">Affecter</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>