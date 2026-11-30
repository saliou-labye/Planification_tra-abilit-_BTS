<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/dechets'))
const onglet = ref('Déclaré')
const recherche = ref('')

const aPeser = computed(() => (data.value || []).filter((d) => d.statut_vente === 'Déclaré'))
const traites = computed(() => (data.value || []).filter((d) => d.statut_vente !== 'Déclaré'))
const liste = computed(() => (onglet.value === 'Déclaré' ? aPeser.value : onglet.value === 'traites' ? traites.value : data.value || [])
  .filter((d) => !recherche.value || `${nomComplet(d.client?.utilisateur)} ${d.client?.quartiers?.[0]?.nom_quart} ${d.type_dechet}`.toLowerCase().includes(recherche.value.toLowerCase())))
const cetteSemaine = computed(() => (data.value || []).filter((d) => d.statut_vente === 'Acheté' && d.date_pesee && parseDate(d.date_pesee) >= lundi(new Date())))
const refuses = computed(() => (data.value || []).filter((d) => d.statut_vente === 'Refusé').length)
const sortis = computed(() => (data.value || []).filter((d) => ['Vendu', 'Transformé'].includes(d.statut_vente) && memeMois(d.date_pesee, moisCle())).reduce((s, d) => s + Number(d.poids_reel || 0), 0))
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Centre de tri</span><h1>Déchets déclarés par les clients</h1></div>
    <div class="acts"><span class="inp" style="width: 260px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Client, quartier…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat"><div class="row"><span class="ic" style="background: var(--jaune-doux); color: #8a6a00"><UiIcon name="scale" :size="18" /></span><b>À peser</b></div><div class="big">{{ aPeser.length }} lots</div><p class="muted">Déclarés, pas encore pesés</p></div>
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="check" :size="18" /></span><b>Achetés cette semaine</b></div><div class="big">{{ fmtKg(cetteSemaine.reduce((s, d) => s + Number(d.poids_reel), 0)) }}</div><p class="muted">{{ cetteSemaine.length }} lots pesés et achetés</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--rouge-doux); color: var(--rouge)"><UiIcon name="x" :size="18" /></span><b>Refusés</b></div><div class="big">{{ refuses }} lot{{ refuses > 1 ? 's' : '' }}</div><p class="muted">Mal triés, rendus au client</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--violet-doux); color: var(--violet)"><UiIcon name="recycle" :size="18" /></span><b>Vendus ou en fumier</b></div><div class="big">{{ fmtTonnes(sortis) }}</div><p class="muted">Depuis le début du mois</p></div>
    </div>

    <div class="card">
      <div class="row wrap"><div><h2>Toutes les déclarations</h2><p class="muted">Le client donne un poids estimé ; vous pesez le poids réel avant d’acheter (RG-13).</p></div>
        <span class="right"><UiTabs v-model="onglet" :items="[{ key: 'Déclaré', label: 'À peser', count: aPeser.length }, { key: 'traites', label: 'Traités', count: traites.length }, { key: 'tous', label: 'Tous', count: (data || []).length }]" /></span></div>
      <div class="tw"><table class="tbl"><thead><tr><th>Client</th><th>Quartier</th><th>Type</th><th>Poids estimé</th><th>Statut</th><th style="text-align: right">Action</th></tr></thead><tbody>
        <tr v-for="d in liste" :key="d.id_dechet">
          <td><span class="row"><UiAv :user="d.client?.utilisateur" :size="32" /><span><b>{{ nomCourt(d.client?.utilisateur) }}</b><p class="muted">{{ fmtRelatif(d.date_declaration) }}</p></span></span></td>
          <td>{{ d.client?.quartiers?.[0]?.nom_quart }}</td><td><UiWaste :type="d.type_dechet" /></td><td>{{ fmtKg(d.poid_estime) }}</td><td><UiBadge :status="d.statut_vente" /></td>
          <td style="text-align: right"><NuxtLink v-if="d.statut_vente === 'Déclaré'" :to="`/tri/controle?id=${d.id_dechet}`" class="btn sm"><UiIcon name="scale" :size="14" />Peser</NuxtLink><span v-else class="muted">Traité</span></td></tr>
      </tbody></table></div>
      <p v-if="!liste.length" class="empty">Aucune déclaration.</p>
    </div>
  </UiState>
</template>
