<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({ dechets: await api('/dechets'), stock: await api('/stock') }))
const choisi = ref(null)
const poids = ref('')
const decision = ref('accepter')

const aPeser = computed(() => (data.value?.dechets || []).filter((d) => d.statut_vente === 'Déclaré'))
const courant = computed(() => aPeser.value.find((d) => d.id_dechet === choisi.value))
const choisir = (d) => { choisi.value = d.id_dechet; poids.value = d.poid_estime; decision.value = 'accepter' }
watch(data, (d) => { if (d && !courant.value) { const voulu = aPeser.value.find((x) => x.id_dechet === Number(route.query.id)) || aPeser.value[0]; if (voulu) choisir(voulu) } })
const ecart = computed(() => (courant.value ? Number(poids.value || 0) - Number(courant.value.poid_estime) : 0))
const fumier = computed(() => courant.value?.type_dechet === 'Organique')
const stockType = computed(() => data.value?.stock.categories.find((c) => c.type === courant.value?.type_dechet)?.quantite || 0)
const enregistrer = async () => {
  const ok = await run(() => api(`/dechets/${courant.value.id_dechet}/controler`, { method: 'PATCH', body: { poids_reel: Number(poids.value), decision: decision.value } }), decision.value === 'accepter' ? 'Lot acheté.' : 'Lot refusé.')
  if (ok) { choisi.value = null; reload() }
}
</script>

<template>
  <PageHead eyebrow="Centre de tri" title="Contrôle du poids et destination" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div v-if="!courant" class="card"><p class="empty">Aucun déchet à peser pour le moment.</p></div>
    <div v-else class="grid g-side" style="grid-template-columns: 340px minmax(0, 1fr)">
      <div class="card">
        <span class="eyebrow">Déclaration à contrôler</span>
        <div class="row"><UiAv :user="courant.client?.utilisateur" :size="40" /><div><b style="font-size: 16px">{{ nomCourt(courant.client?.utilisateur) }}</b><p class="muted">Client · {{ courant.client?.quartiers?.[0]?.nom_quart }}</p></div></div>
        <div class="row"><UiIcon name="recycle" :size="15" /><span class="muted">Type</span><span class="right"><UiWaste :type="courant.type_dechet" /></span></div>
        <div class="row"><UiIcon name="scale" :size="15" /><span class="muted">Poids estimé</span><b class="right">{{ fmtKg(courant.poid_estime) }}</b></div>
        <div class="row"><UiIcon name="clock" :size="15" /><span class="muted">Déclaré le</span><b class="right">{{ fmtRelatif(courant.date_declaration) }}</b></div>
        <UiSteps :steps="[{ titre: 'Déclaré', sous: `Par ${nomCourt(courant.client?.utilisateur)}`, etat: 'done' }, { titre: 'Acheté ou refusé', sous: 'Après votre pesée', etat: 'now' }, { titre: 'Vendu ou fumier', sous: 'Selon la destination choisie', etat: 'todo' }]" />
        <hr class="sep" /><div class="row"><b>Ensuite à peser</b><span class="muted right">{{ aPeser.length - 1 }} lots</span></div>
        <button v-for="d in aPeser.filter((x) => x.id_dechet !== choisi)" :key="d.id_dechet" type="button" class="opt" @click="choisir(d)"><UiAv :user="d.client?.utilisateur" :size="30" /><div class="grow"><b>{{ nomCourt(d.client?.utilisateur) }}</b><p class="muted">{{ d.type_dechet }} · {{ fmtKg(d.poid_estime) }} estimés</p></div><UiWaste :type="d.type_dechet" :label="false" :size="26" /></button>
        <div class="alert gris" style="margin-top: auto"><UiIcon name="info" :size="16" />Refusez un lot mal trié ou sale : il est rendu au client.</div>
      </div>

      <div class="col" style="gap: 16px">
        <div class="card">
          <div><h2>Pesée et décision</h2><p class="muted">Le poids réel remplace le poids estimé (RG-13).</p></div>
          <div class="grid g2">
            <div class="card sapin" style="align-items: center; justify-content: center; text-align: center; min-height: 190px"><span class="eyebrow" style="color: #b9cdbd">Poids réel</span><div style="font: 800 52px Fustat; color: var(--jaune)">{{ fmtNum(poids, 1) }} <small style="font-size: 22px">kg</small></div><UiIcon name="scale" :size="34" /></div>
            <div class="col">
              <label class="field"><span>Poids réel (kg)</span><span class="inp"><UiIcon name="scale" :size="16" /><input v-model="poids" type="number" min="0.1" step="0.1" required /></span></label>
              <div v-if="ecart" class="alert jaune"><UiIcon name="trend" :size="16" />Écart avec l’estimation : {{ fmtNum(Math.abs(ecart), 1) }} kg de {{ ecart < 0 ? 'moins' : 'plus' }}</div>
              <span class="lbl">Décision</span>
              <div class="row"><button type="button" class="btn" :class="{ d: decision === 'accepter' }" @click="decision = 'accepter'"><UiIcon name="check" :size="15" />Acheter le lot</button><button type="button" class="btn" :class="{ r: decision === 'refuser' }" @click="decision = 'refuser'"><UiIcon name="x" :size="15" />Refuser</button></div>
              <div class="alert gris"><UiIcon name="x" :size="14" />Si vous refusez : statut « Refusé », le lot ne rejoint pas le stock.</div>
            </div>
          </div>
        </div>
        <div class="card">
          <div><h2>Destination du lot</h2><p class="muted">Chaque déchet trié est soit vendu à un partenaire, soit transformé en fumier (RG-14).</p></div>
          <div class="grid g2">
            <div class="opt" :class="{ on: !fumier && decision === 'accepter', off: fumier }"><span class="wi" style="background: var(--bleu-doux); color: var(--bleu); width: 36px; height: 36px"><UiIcon name="store" :size="17" /></span><div><b>Vente à un partenaire</b><p class="muted">Le lot rejoint le stock de {{ courant.type_dechet.toLowerCase() }} ({{ fmtKg(stockType) }}).</p></div><span class="radio"><UiIcon v-if="!fumier && decision === 'accepter'" name="check" :size="12" /></span></div>
            <div class="opt" :class="{ on: fumier && decision === 'accepter', off: !fumier }"><span class="wi" style="background: var(--vert-doux); color: var(--vert); width: 36px; height: 36px"><UiIcon name="leaf" :size="17" /></span><div><b>Transformer en fumier</b><p class="muted">Seulement pour l’organique.</p></div><span class="radio"><UiIcon v-if="fumier && decision === 'accepter'" name="check" :size="12" /></span></div>
          </div>
          <span class="lbl">Ce qui sera enregistré</span>
          <div class="grid g3"><div class="suivi"><span class="eyebrow">Poids réel</span><b>{{ fmtKg(poids) }}</b></div><div class="suivi"><span class="eyebrow">Statut</span><UiBadge :status="decision === 'refuser' ? 'Refusé' : fumier ? 'Transformé' : 'Acheté'" /></div><div class="suivi"><span class="eyebrow">Destination</span><b>{{ decision === 'refuser' ? '—' : fumier ? 'Fumier' : 'Vente à un partenaire' }}</b></div></div>
          <div class="row" style="justify-content: flex-end"><NuxtLink to="/tri/declares" class="btn">Annuler</NuxtLink><button class="btn p lg" :disabled="busy || !poids" @click="enregistrer"><UiIcon name="check" :size="15" />Enregistrer la décision</button></div>
        </div>
      </div>
    </div>
  </UiState>
</template>
