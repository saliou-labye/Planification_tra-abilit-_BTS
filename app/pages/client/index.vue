<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { user } = useAuth()
const { data, loading, error, reload } = useLoad(async () => {
  const [me, collectes, payements, dechets, evaluations, parametres] = await Promise.all([api('/me'), api('/collectes'), api('/payements'), api('/dechets'), api('/evaluations'), api('/parametres')])
  return { quartier: me.quartier, collectes, payements, dechets, evaluations: evaluations.evaluations, parametres }
})
const cle = moisCle()
const duJour = computed(() => (data.value?.collectes || []).find((c) => estAujourdhui(c.date_prevue) && c.statut_collec !== 'Annulée'))
const prochaine = computed(() => (data.value?.collectes || []).find((c) => isoDate(c.date_prevue) > aujourdhui() && c.statut_collec === 'Planifiée'))
const titre = computed(() => {
  const s = duJour.value?.statut_collec
  return s === 'En cours' ? 'Le camion est en tournée' : s === 'Planifiée' ? 'Le camion passe aujourd’hui' : s ? 'Le camion est passé' : 'Pas de passage aujourd’hui'
})
const semaine = computed(() => Array.from({ length: 6 }, (_, i) => ajouterJours(lundi(new Date()), i)))
const collecteJour = (j) => (data.value?.collectes || []).find((c) => isoDate(c.date_prevue) === isoDate(j) && c.statut_collec !== 'Annulée')
const facture = computed(() => (data.value?.payements || []).find((p) => p.mois_concerne === cle))
const statutFacture = computed(() => facture.value?.statut_pay || 'À payer')
const pesesMois = computed(() => (data.value?.dechets || []).filter((d) => d.poids_reel && memeMois(d.date_pesee, cle)))
const kgMois = computed(() => pesesMois.value.reduce((s, d) => s + Number(d.poids_reel), 0))
const dernieres = computed(() => (data.value?.collectes || []).filter((c) => ['Effectuée', 'Réceptionnée', 'Annulée'].includes(c.statut_collec)).sort((a, b) => b.date_prevue.localeCompare(a.date_prevue)).slice(0, 4))
const note = (c) => (data.value?.evaluations || []).find((e) => e.id_collect === c.id_collect)
const derniereANoter = computed(() => dernieres.value.find((c) => c.statut_collec !== 'Annulée' && !note(c)))
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">{{ fmtEntete(new Date()) }}</span><h1>Bonjour, {{ user?.prenom_utilisateur }}</h1></div>
    <div class="acts"><NuxtLink to="/client/reclamations" class="btn lg"><UiIcon name="message" :size="16" />Faire une réclamation</NuxtLink><NuxtLink to="/client/declarations" class="btn p lg"><UiIcon name="recycle" :size="16" />Déclarer des déchets</NuxtLink></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr)">
      <div class="card sapin" style="gap: 14px">
        <div class="row"><span class="badge" style="background: rgba(255,255,255,.12); color: #d9ead0">Aujourd’hui dans votre quartier</span><span class="chip right"><UiIcon name="pin" :size="13" />Quartier {{ data.quartier?.nom_quart }}</span></div>
        <h1 style="color: #fff; font-size: 38px">{{ titre }}</h1>
        <div class="row"><UiBadge v-if="duJour" :status="duJour.statut_collec" /><span style="color: #c9dccd">Prochain passage : {{ prochaine ? fmtJourLong(prochaine.date_prevue) : 'à venir' }}</span></div>
        <UiTruck :statut="duJour?.statut_collec || 'Effectuée'" :width="90" color="#B0D182" />
        <div class="grid" style="grid-template-columns: repeat(6, 1fr); gap: 8px">
          <div v-for="j in semaine" :key="j.toISOString()" style="border-radius: 14px; padding: 8px 4px; text-align: center" :style="estAujourdhui(j) ? 'background: var(--tendre); color: var(--sapin)' : collecteJour(j) ? 'border: 1.5px dashed #6c8a74' : 'background: rgba(255,255,255,.06)'">
            <small style="font-weight: 800; font-size: 10px; opacity: .8">{{ j.toLocaleDateString('fr-FR', { weekday: 'short' }).toUpperCase() }}</small><div style="font: 800 20px Fustat">{{ j.getDate() }}</div></div>
        </div>
        <div class="row"><template v-if="duJour"><UiAv :user="duJour.collecteur?.utilisateur" :size="26" /><span style="color: #c9dccd">{{ nomCourt(duJour.collecteur?.utilisateur) }} · camion {{ plaque(duJour.vehicule?.immatriculation).pays }} {{ plaque(duJour.vehicule?.immatriculation).numero }}</span></template>
          <NuxtLink to="/client/calendrier" class="right" style="font-weight: 800">Voir le calendrier →</NuxtLink></div>
      </div>

      <div class="col" style="gap: 16px">
        <div class="card jaune">
          <div class="row"><span class="eyebrow" style="color: var(--sapin)">Facture de {{ moisNom(cle) }}</span><UiBadge class="right" :status="statutFacture" /></div>
          <div style="font: 800 40px Fustat; color: var(--sapin)">{{ fmtMoney(data.parametres.montant_mensuel) }}</div>
          <p style="color: var(--sapin)">{{ moisLabel(cle) }} · un seul paiement par mois</p>
          <NuxtLink v-if="['À payer', 'Échoué'].includes(statutFacture)" to="/client/paiements" class="btn d block lg">Payer maintenant<UiIcon name="arrowR" :size="16" /></NuxtLink>
          <NuxtLink v-else to="/client/paiements" class="btn d block lg">Voir mon paiement</NuxtLink>
          <p class="small center" style="color: var(--sapin)"><UiIcon name="printer" :size="13" /> Reçu à imprimer après le paiement</p>
        </div>
        <NuxtLink to="/client/declarations" class="card row" style="flex-direction: row; align-items: center"><span class="wi" style="background: var(--violet-doux); color: var(--violet); width: 40px; height: 40px"><UiIcon name="box" :size="18" /></span><div class="grow"><p class="muted">Vendus au centre en {{ moisNom(cle) }}</p><b style="font: 800 22px Fustat">{{ fmtKg(kgMois) }}</b></div><UiIcon name="chevR" :size="16" /></NuxtLink>
      </div>
    </div>

    <div class="grid g4">
      <NuxtLink to="/client/declarations" class="card tight row" style="flex-direction: row; align-items: center"><span class="wi" style="background: var(--vert-doux); color: var(--vert); width: 40px; height: 40px"><UiIcon name="recycle" :size="19" /></span><div><b>Déclarer des déchets à vendre</b><p class="muted">Bouteilles, ferraille, carton…</p></div></NuxtLink>
      <NuxtLink to="/client/signalements" class="card tight row" style="flex-direction: row; align-items: center"><span class="wi" style="background: var(--rouge-doux); color: var(--rouge); width: 40px; height: 40px"><UiIcon name="alert" :size="19" /></span><div><b>Signaler une voie polluée</b><p class="muted">Position sur la carte</p></div></NuxtLink>
      <NuxtLink to="/client/reclamations" class="card tight row" style="flex-direction: row; align-items: center"><span class="wi" style="background: var(--orange-doux); color: var(--orange); width: 40px; height: 40px"><UiIcon name="message" :size="19" /></span><div><b>Faire une réclamation</b><p class="muted">Un passage manqué ?</p></div></NuxtLink>
      <NuxtLink to="/client/evaluations" class="card tight row" style="flex-direction: row; align-items: center"><span class="wi" style="background: var(--jaune-doux); color: #8a6a00; width: 40px; height: 40px"><UiIcon name="star" :size="19" /></span><div><b>Noter la collecte</b><p class="muted">{{ derniereANoter ? 'Celle du ' + fmtJour(derniereANoter.date_prevue) : 'Rien à noter' }}</p></div></NuxtLink>
    </div>

    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr)">
      <div class="card">
        <div class="row"><div><h2>Mes déchets déclarés</h2><p class="muted">Ce que vous avez mis de côté pour le vendre. Le centre de tri pèse le poids réel.</p></div><NuxtLink to="/client/declarations" class="btn sm right"><UiIcon name="plus" :size="14" />Déclarer</NuxtLink></div>
        <div class="tw"><table class="tbl"><thead><tr><th>Type</th><th>Poids estimé</th><th>Poids réel</th><th>Statut</th></tr></thead><tbody>
          <tr v-for="d in data.dechets.slice(0, 5)" :key="d.id_dechet"><td><UiWaste :type="d.type_dechet" /></td><td>{{ fmtKg(d.poid_estime) }}</td><td>{{ d.poids_reel ? fmtKg(d.poids_reel) : 'À peser' }}</td><td><UiBadge :status="d.statut_vente" /></td></tr>
        </tbody></table></div>
        <p v-if="!data.dechets.length" class="empty">Vous n’avez encore rien déclaré.</p>
        <div class="suivi row"><UiIcon name="scale" :size="16" /><span>Pesé par le centre de tri en {{ moisNom(cle) }}</span><b class="right">{{ fmtKg(kgMois) }}</b></div>
      </div>
      <div class="card">
        <h2>Dernières collectes</h2>
        <div v-for="c in dernieres" :key="c.id_collect" class="row"><span class="wi" :style="{ background: c.statut_collec === 'Annulée' ? 'var(--rouge-doux)' : 'var(--vert-doux)', color: c.statut_collec === 'Annulée' ? 'var(--rouge)' : 'var(--vert)' }"><UiIcon :name="c.statut_collec === 'Annulée' ? 'x' : 'check'" :size="14" /></span>
          <div class="grow"><b>{{ fmtRelatif(c.date_prevue) }}</b><p v-if="c.statut_collec === 'Annulée'" class="muted">Camion en panne</p><NuxtLink v-else-if="!note(c)" to="/client/evaluations" style="color: var(--vert); font-weight: 800; font-size: 12.5px">Donner une note</NuxtLink><UiStars v-else :model-value="note(c).note_obte" :size="12" /></div><UiBadge :status="c.statut_collec === 'Réceptionnée' ? 'Effectuée' : c.statut_collec" /></div>
        <p v-if="!dernieres.length" class="empty">Aucune collecte passée.</p>
        <NuxtLink to="/client/calendrier" class="center" style="color: var(--vert); font-weight: 800">Tout l’historique →</NuxtLink>
      </div>
    </div>
  </UiState>
</template>
