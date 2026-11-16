tions: await api('/reclamations'), collectes: await api('/collectes') }))
const f = reactive({ description: '', id_collect: '' })

const envoyer = async () => {
  const ok = await run(() => api('/reclamations', { method: 'POST', body: { description: f.description, id_collect: f.id_collect || null } }), 'Réclamation envoyée.')
  if (ok) { f.description = ''; f.id_collect = ''; reload() }
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Mes réclamations">
        <UiTable :columns="[{ key: 'date_soumi', label: 'Date' }, { key: 'description', label: 'Description' }, { key: 'statut', label: 'Statut' }]" :rows="data.reclamations" empty="Aucune réclamation.">
          <template #cell-date_soumi="{ value }">{{ fmtDate(value) }}</template>
          <template #cell-statut="{ value }"><UiBadge :status="value" /></template>
        </UiTable>
      </UiCard>
      <UiCard title="Nouvelle réclamation">
        <form class="form" @submit.prevent="envoyer">
          <label class="field">
            <span>Collecte concernée (facultatif)</span>
            <select v-model="f.id_collect">
              <option value="">Aucune</option>
              <option v-for="c in data.collectes" :key="c.id_collect" :value="c.id_collect">{{ fmtDate(c.date_prevue) }} · {{ c.statut_collec }}</option>
            </select>
          </label>
          <label class="field"><span>Description</span><textarea v-model="f.description" required /></label>
          <button class="btn p" :disabled="busy">Envoyer</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>