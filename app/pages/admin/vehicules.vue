<script setup>
definePageMeta({ layout: 'dashboard', title: 'Véhicules' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/vehicules'))
const f = reactive({ immatriculation: '', type_vehicule: 'Camion benne' })

const ajouter = async () => {
  const ok = await run(() => api('/vehicules', { method: 'POST', body: { ...f } }), 'Véhicule ajouté.')
  if (ok) { f.immatriculation = ''; reload() }
}
const supprimer = async (v) => {
  if (!confirm(`Supprimer le véhicule ${v.immatriculation} ?`)) return
  const ok = await run(() => api(`/vehicules/${v.id_vehicu}`, { method: 'DELETE' }), 'Véhicule supprimé.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Parc de véhicules">
        <UiTable :columns="[{ key: 'immatriculation', label: 'Immatriculation' }, { key: 'type_vehicule', label: 'Type' }, { key: 'act', label: '' }]" :rows="data" empty="Aucun véhicule.">
          <template #cell-act="{ row }"><button class="btn sm r" @click="supprimer(row)">Supprimer</button></template>
        </UiTable>
      </UiCard>
      <UiCard title="Ajouter un véhicule">
        <form class="form" @submit.prevent="ajouter">
          <label class="field"><span>Immatriculation</span><input v-model="f.immatriculation" placeholder="TG-0000-AB" required /></label>
          <label class="field"><span>Type</span><input v-model="f.type_vehicule" required /></label>
          <button class="btn p" :disabled="busy">Ajouter</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>