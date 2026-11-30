<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user } = useAuth()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/collectes'))
const recherche = ref('')
const choisie = ref(null)
const detail = ref(null)

const jour = computed(() => (data.value || []).filter((c) => estAujourdhui(c.date_prevue) || (c.statut_collec === 'Effectuée')))
const du = computed(() => jour.value.filter((c) => !recherche.value || `${c.id_collect} ${c.quartier?.nom_quart} ${c.vehicule?.immatriculation}`.toLowerCase().includes(recherche.value.toLowerCase())))
const enRoute = computed(() => du.value.filter((c) => c.statut_collec === 'En cours'))
const arrivees = computed(() => du.value.filter((c) => c.statut_collec === 'Effectuée'))
const recues = computed(() => du.value.filter((c) => c.statut_collec === 'Réceptionnée'))
const courante = computed(() => (data.value || []).find((c) => c.id_collect === choisie.value))
const choisir = async (c) => { choisie.value = c.id_collect; try { detail.value = await api(`/collectes/${c.id_collect}`) } catch { detail.value = null } }
watch(data, (d) => { if (d && !choisie.value) { const c = d.find((x) => x.statut_collec === 'Effectuée') || d.find((x) => estAujourdhui(x.date_prevue)); if (c) choisir(c) } })
const receptionner = async (c) => {
  const ok = await run(() => api(`/collectes/${c.id_collect}/receptionner`, { method: 'PATCH' }), 'Réception confirmée.')
  if (ok) { await reload(); choisir(c) }
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Centre de tri · {{ fmtEntete(new Date()).replace(/ \d{4}$/, '') }}</span><h1>Collectes à réceptionner</h1></div>
    <div class="acts"><span class="inp" style="width: 280px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Numéro, quartier, véhicule…" /></span></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="card">
      <div class="row"><h2>Arrivées au centre</h2><span class="muted right">Les camions de la journée, de la route vers le centre</span></div>
      <div class="grid g3" style="grid-template-columns: 1fr 1.4fr .8fr">
        <div class="suivi"><div class="row"><span class="eyebrow">En route vers le centre</span><b class="right">{{ enRoute.length }}</b></div><div class="row wrap"><span v-for="c in enRoute" :key="c.id_collect" class="chip" style="background: var(--orange); color: #fff; border: 0"><UiTruck statut="En cours" :width="26" color="#fff" />{{ c.quartier?.nom_quart }} · n° {{ c.id_collect }}</span></div></div>
        <div class="suivi"><div class="row"><span class="eyebrow">Arrivées · à réceptionner</span><b class="right">{{ arrivees.length }}</b></div><div class="row wrap"><button v-for="c in arrivees" :key="c.id_collect" type="button" class="chip" :class="{ on: choisie === c.id_collect }" style="background: var(--vert); color: #fff; border: 0" @click="choisir(c)"><UiTruck statut="Effectuée" :width="26" color="#fff" />{{ c.quartier?.nom_quart }} · n° {{ c.id_collect }}</button></div></div>
        <div class="suivi"><div class="row"><span class="eyebrow">Réceptionnées</span><b class="right">{{ recues.length }}</b></div><div class="row wrap"><span v-for="c in recues" :key="c.id_collect" class="chip" style="background: var(--violet); color: #fff; border: 0"><UiTruck statut="Réceptionnée" :width="26" color="#fff" />{{ c.quartier?.nom_quart }}</span></div></div>
      </div>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr)">
      <div class="card">
        <div class="row"><div><h2>Collectes du jour</h2><p class="muted">Une collecte se réceptionne quand elle est effectuée (RG-08).</p></div><span class="badge b-gris right">Effectuées {{ arrivees.length }}</span></div>
        <div class="tw"><table class="tbl"><thead><tr><th>N°</th><th>Quartier</th><th>Collecteur</th><th>Véhicule</th><th>Statut</th><th style="text-align: right">Action</th></tr></thead><tbody>
          <tr v-for="c in du" :key="c.id_collect" class="click" :class="{ sel: choisie === c.id_collect }" @click="choisir(c)">
            <td class="num">{{ c.id_collect }}</td><td class="strong">{{ c.quartier?.nom_quart }}</td><td><span class="row"><UiAv :user="c.collecteur?.utilisateur" :size="24" />{{ nomCourt(c.collecteur?.utilisateur) }}</span></td><td><UiPlaque :immat="c.vehicule?.immatriculation" /></td><td><UiBadge :status="c.statut_collec" /></td>
            <td style="text-align: right"><button v-if="c.statut_collec === 'Effectuée'" class="btn p sm" :disabled="busy" @click.stop="receptionner(c)">Réception</button><span v-else-if="c.statut_collec === 'Réceptionnée'" class="muted">Par {{ nomCourt(c.service_trie?.utilisateur) }}</span><span v-else class="muted">—</span></td></tr>
        </tbody></table></div>
        <p v-if="!du.length" class="empty">Aucune collecte aujourd’hui.</p>
      </div>

      <div v-if="courante" class="card">
        <div class="row"><div><span class="eyebrow">Réception</span><h2>Collecte n° {{ courante.id_collect }}</h2></div><UiBadge class="right" :status="courante.statut_collec" /></div>
        <div class="row"><UiIcon name="building" :size="15" /><span class="muted">Quartier</span><b class="right">{{ courante.quartier?.nom_quart }}</b></div>
        <div class="row"><UiIcon name="user" :size="15" /><span class="muted">Collecteur</span><b class="right">{{ nomCourt(courante.collecteur?.utilisateur) }}</b></div>
        <div class="row"><UiIcon name="truck" :size="15" /><span class="muted">Véhicule</span><span class="right"><UiPlaque :immat="courante.vehicule?.immatriculation" /></span></div>
        <UiSteps :steps="[{ titre: 'Effectuée', sous: courante.date_effect ? `Date effective : ${estAujourdhui(courante.date_effect) ? 'aujourd’hui' : fmtJour(courante.date_effect)}` : 'Pas encore effectuée', etat: ['Effectuée', 'Réceptionnée'].includes(courante.statut_collec) ? 'done' : 'todo' }, { titre: 'Réceptionnée', sous: courante.statut_collec === 'Réceptionnée' ? `Par ${nomCourt(courante.service_trie?.utilisateur)}` : `Par vous, ${nomCourt(user)}, service de tri`, etat: courante.statut_collec === 'Réceptionnée' ? 'done' : courante.statut_collec === 'Effectuée' ? 'now' : 'todo' }]" />
        <div class="suivi"><span class="eyebrow">Ensuite : le tri</span><p class="muted" style="margin: 6px 0">Les trieurs séparent le contenu par catégorie (RG-14).</p><div class="row wrap"><UiWaste v-for="t in Object.keys(WASTE)" :key="t" :type="t" /></div></div>
        <template v-if="courante.statut_collec === 'Effectuée'">
          <button class="btn p block lg" style="margin-top: auto" :disabled="busy" @click="receptionner(courante)"><UiIcon name="check" :size="16" />Confirmer la réception</button>
          <p class="muted center">Votre nom sera enregistré à la collecte : c’est la traçabilité.</p>
        </template>
      </div>
    </div>
  </UiState>
</template>
