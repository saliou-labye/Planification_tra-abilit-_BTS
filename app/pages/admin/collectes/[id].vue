<script setup>
definePageMeta({ layout: 'dashboard', title: 'Suivi d’une collecte' })
const api = useApi()
const route = useRoute()
const { data, loading, error, reload } = useLoad(() => api(`/collectes/${route.params.id}`))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <NuxtLink to="/admin/collectes" class="btn sm" style="align-self: flex-start">← Retour aux collectes</NuxtLink>

    <div class="grid g2">
      <UiCard :title="`Collecte du ${fmtDate(data.date_prevue)}`" sub="Fiche de la collecte">
        <div class="row"><UiBadge :status="data.statut_collec" /></div>
        <div class="grid g2">
          <div><p class="muted">Quartier</p><p>{{ data.quartier?.nom_quart || '—' }}</p></div>
          <div><p class="muted">Date effective</p><p>{{ fmtDate(data.date_effect) }}</p></div>
          <div><p class="muted">Collecteur</p><p>{{ nomComplet(data.collecteur?.utilisateur) }}</p></div>
          <div><p class="muted">Véhicule</p><p>{{ data.vehicule ? `${data.vehicule.immatriculation} · ${data.vehicule.type_vehicule}` : '—' }}</p></div>
          <div><p class="muted">Service de tri</p><p>{{ nomComplet(data.service_trie?.utilisateur) }}</p></div>
        </div>
      </UiCard>

      <UiCard title="Historique de la collecte" sub="Qui a fait quoi, et quand.">
        <ol class="timeline">
          <li v-for="s in data.suivis" :key="s.id_suivi">
            <div class="row"><UiBadge :status="s.statut" /><span class="muted">{{ fmtDateHeure(s.date_action) }}</span></div>
            <p class="muted">par {{ s.utilisateur ? nomComplet(s.utilisateur) : 'système' }}</p>
          </li>
        </ol>
        <div v-if="!data.suivis?.length" class="empty">Aucun historique enregistré pour cette collecte.</div>
      </UiCard>
    </div>

    <div class="grid g2">
      <UiCard title="Avis des clients">
        <div v-if="!data.evaluations?.length" class="empty">Aucun avis.</div>
        <div v-for="e in data.evaluations" :key="e.id_evalu" class="stack">
          <div class="row"><UiStars :model-value="Number(e.note_obte)" /><span class="muted">{{ nomComplet(e.client?.utilisateur) }}</span></div>
          <p v-if="e.commentaire">{{ e.commentaire }}</p>
        </div>
      </UiCard>
      <UiCard title="Réclamations liées">
        <div v-if="!data.reclamations?.length" class="empty">Aucune réclamation.</div>
        <div v-for="r in data.reclamations" :key="r.id_reclam" class="stack">
          <div class="row"><b>{{ nomComplet(r.client?.utilisateur) }}</b><UiBadge class="right" :status="r.statut" /></div>
          <p>{{ r.description }}</p>
        </div>
      </UiCard>
    </div>
  </UiState>
</template>
