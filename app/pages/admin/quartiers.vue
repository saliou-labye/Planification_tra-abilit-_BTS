<script setup>
definePageMeta({ layout: 'dashboard', title: 'Quartiers' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/quartiers'))
const f = reactive({ nom_quart: '', description: '' })

const ajouter = async () => {
  const ok = await run(() => api('/quartiers', { method: 'POST', body: { ...f } }), 'Quartier ajouté.')
  if (ok) { f.nom_quart = ''; f.description = ''; reload() }
}
const renommer = async (q) => {
  const nom = prompt('Nouveau nom du quartier', q.nom_quart)
  if (!nom || nom === q.nom_quart) return
  const ok = await run(() => api(`/quartiers/${q.id_quart}`, { method: 'PUT', body: { nom_quart: nom } }), 'Quartier modifié.')
  if (ok) reload()
}
const supprimer = async (q) => {
  if (!confirm(`Supprimer le quartier « ${q.nom_quart} » ?`)) return
  const ok = await run(() => api(`/quartiers/${q.id_quart}`, { method: 'DELETE' }), 'Quartier supprimé.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Liste des quartiers">
        <UiTable :columns="[{ key: 'nom_quart', label: 'Nom' }, { key: 'description', label: 'Description' }, { key: 'act', label: '' }]" :rows="data" empty="Aucun quartier.">
          <template #cell-act="{ row }"><div class="row"><button class="btn sm" @click="renommer(row)">Renommer</button><button class="btn sm r" @click="supprimer(row)">Supprimer</button></div></template>
        </UiTable>
      </UiCard>
      <UiCard title="Ajouter un quartier">
        <form class="form" @submit.prevent="ajouter">
          <label class="field"><span>Nom</span><input v-model="f.nom_quart" required /></label>
          <label class="field"><span>Description</span><textarea v-model="f.description" /></label>
          <button class="btn p" :disabled="busy">Ajouter</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>