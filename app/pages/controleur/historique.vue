<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { profilId } = useAuth()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const mois = ref(moisCle())
const options = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return moisCle(d) })
const onglet = ref('tous')
const recherche = ref('')

const traites = computed(() => (data.value || []).filter((s) => Number(s.id_controlleur) === Number(profilId.value) && ['Résolu', 'Rejeté', 'Confirmé'].includes(s.statut_signal) && memeMois(s.date_traite, mois.value)))
const liste = computed(() => traites.value.filter((s) => (onglet.value === 'tous' || s.statut_signal === onglet.value) && (!recherche.value || `${s.type_anomalie} ${s.client?.quartiers?.[0]?.nom_quart}`.toLowerCase().includes(recherche.value.toLowerCase()))))
const nb = (st) => traites.value.filter((s) => s.statut_signal === st).length
const parType = computed(() => Object.entries(traites.value.reduce((m, s) => ({ ...m, [s.type_anomalie]: (m[s.type_anomalie] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]))
const maxType = computed(() => Math.max(1, ...parType.value.map((t) => t[1])))
const pct = (n) => (traites.value.length ? (n * 100) / traites.value.length : 0)
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Contrôle</span><h1>Historique</h1></div>
    <div class="acts"><span class="inp" style="width: 230px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Quartier, type…" /></span><select v-model="mois" style="width: 180px; height: 42px"><option v-for="m in options" :key="m" :value="m">{{ moisLabel(m) }}</option></select></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr)">
      <div class="card">
        <div class="row wrap"><div><h2>Signalements traités</h2><p class="muted">Ceux que vous avez confirmés, rejetés ou résolus.</p></div>
          <span class="right"><UiTabs v-model="onglet" :items="[{ key: 'tous', label: 'Tous', count: traites.length }, { key: 'Résolu', label: 'Résolus', count: nb('Résolu') }, { key: 'Rejeté', label: 'Rejetés', count: nb('Rejeté') }]" /></span></div>
        <div class="tw"><table class="tbl"><thead><tr><th>Type</th><th>Lieu</th><th>Signalé par</th><th>Traité le</th><th>Statut</th></tr></thead><tbody>
          <tr v-for="s in liste" :key="s.id_signal"><td><span class="row"><span class="wi" style="background: var(--gris-doux); color: var(--encre-douce)"><UiIcon :name="anomalieIcon(s.type_anomalie)" :size="14" /></span><b>{{ s.type_anomalie }}</b></span></td><td>{{ s.client?.quartiers?.[0]?.nom_quart || '—' }}</td><td>{{ nomCourt(s.client?.utilisateur) }}</td><td>{{ fmtJour(s.date_traite) }}</td><td><UiBadge :status="s.statut_signal" /></td></tr>
        </tbody></table></div>
        <p v-if="!liste.length" class="empty">Aucun signalement traité ce mois-ci.</p>
      </div>
      <div class="card">
        <span class="eyebrow">{{ moisNom(mois).toUpperCase() }}</span>
        <div class="row"><b style="font: 800 40px Fustat; color: var(--sapin)">{{ traites.length }}</b><span class="muted">signalements traités</span></div>
        <div class="progress"><i :style="{ width: pct(nb('Résolu')) + '%', background: '#147A46' }" /><i :style="{ width: pct(nb('Rejeté')) + '%', background: '#8C959B' }" /><i :style="{ width: pct(nb('Confirmé')) + '%', background: '#D64545' }" /></div>
        <div class="col" style="gap: 4px"><span><i style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #147A46; margin-right: 6px" />Résolus <b class="right">{{ nb('Résolu') }}</b></span><span class="row"><span><i style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #8C959B; margin-right: 6px" />Rejetés</span><b class="right">{{ nb('Rejeté') }}</b></span><span class="row"><span><i style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #D64545; margin-right: 6px" />Confirmés, à résoudre</span><b class="right">{{ nb('Confirmé') }}</b></span></div>
        <hr class="sep" /><b>Par type</b>
        <div v-for="[t, n] in parType" :key="t" class="hbar" style="grid-template-columns: 110px 1fr 22px"><span>{{ t }}</span><div class="track" style="background: #8A5A3C"><span class="dot" :style="{ left: (n / maxType) * 90 + '%', background: '#8A5A3C' }" /></div><b>{{ n }}</b></div>
      </div>
    </div>
  </UiState>
</template>
