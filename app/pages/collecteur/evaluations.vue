<script setup>
definePageMeta({ layout: 'dashboard', title: 'Mes évaluations' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/evaluations'))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Avis des clients">
        <div v-for="e in data.evaluations" :key="e.id_evalu" class="stack">
          <div class="row"><b>{{ nomComplet(e.client?.utilisateur) }}</b><UiStars :model-value="e.note_obte" /><span class="muted right">{{ fmtDate(e.date_evalue) }}</span></div>
          <p>{{ e.commentaire || 'Sans commentaire.' }}</p>
          <hr class="sep" />
        </div>
        <div v-if="!data.evaluations.length" class="empty">Aucune évaluation pour le moment.</div>
      </UiCard>
      <div class="stat">
        <div class="l">Note moyenne</div>
        <div class="big" style="color: var(--sapin)">{{ data.moyenne || '—' }}<span class="muted"> / 5</span></div>
        <UiStars :model-value="Math.round(data.moyenne)" />
        <p class="muted">{{ data.evaluations.length }} avis</p>
      </div>
    </div>
  </UiState>
</template>