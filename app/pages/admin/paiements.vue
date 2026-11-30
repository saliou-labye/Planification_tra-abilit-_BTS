<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const mois = ref(moisCle())
const options = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return moisCle(d) })
const vue = ref('mois')
const onglet = ref('En attente')
const choisi = ref(null)

const q = computed(() => encodeURIComponent(mois.value))
const { data, loading, error, reload } = useLoad(async () => {
  const [paiements, synthese, reclamations, impayes] = await Promise.all([api(`/payements?mois=${q.value}`), api(`/payements/synthese?mois=${q.value}`), api('/reclamations'), api(`/payements/impayes?mois=${q.value}`)])
  return { paiements, synthese, reclamations, impayes }
})
watch(mois, () => { choisi.value = null; reload() })

const liste = computed(() => (data.value?.paiements || []).filter((p) => p.statut_pay === onglet.value))
const courant = computed(() => (data.value?.paiements || []).find((p) => p.id_paiy === choisi.value))
const compte = (s) => (data.value?.paiements || []).filter((p) => p.statut_pay === s).length
watch(liste, (l) => { if (l.length && !l.some((p) => p.id_paiy === choisi.value)) choisi.value = l[0].id_paiy; if (!l.length) choisi.value = null })
const reclamation = computed(() => (data.value?.reclamations || []).find((r) => r.id_client === courant.value?.id_client && r.statut !== 'Clôturée'))

const decider = async (action) => {
  const ok = await run(() => api(`/payements/${courant.value.id_paiy}/${action}`, { method: 'PATCH' }), action === 'confirmer' ? 'Paiement confirmé.' : 'Paiement refusé.')
  if (ok) reload()
}
</script>

<template>
  <PageHead eyebrow="Gestion" title="Suivi des paiements">
    <UiTabs v-model="vue" :items="[{ key: 'mois', label: 'Par mois' }, { key: 'client', label: 'Par client' }]" />
    <select v-model="mois" style="width: 190px; height: 42px"><option v-for="m in options" :key="m" :value="m">{{ moisLabel(m) }}</option></select>
  </PageHead>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div class="stat jaune"><div class="row"><span class="ic"><UiIcon name="receipt" :size="18" /></span><b>À confirmer</b></div><div class="big">{{ data.synthese.a_confirmer.n }} <small style="color: var(--sapin)">envois</small></div><p>{{ fmtMoney(data.synthese.a_confirmer.montant) }} à vérifier</p></div>
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="check" :size="18" /></span><b>Payé en {{ moisNom(mois) }}</b></div><div class="big">{{ data.synthese.payes.taux }} %</div><p class="muted">{{ fmtNum(data.synthese.payes.n, 0) }} clients sur {{ fmtNum(data.synthese.clients, 0) }}</p></div>
      <div class="stat"><div class="row"><span class="ic"><UiIcon name="wallet" :size="18" /></span><b>Encaissé</b></div><div class="big">{{ fmtMoney(data.synthese.encaisse) }}</div><p class="muted">{{ fmtNum(data.synthese.payes.n, 0) }} × {{ fmtMoney(data.synthese.payes.n ? data.synthese.encaisse / data.synthese.payes.n : 0) }}</p></div>
      <div class="stat"><div class="row"><span class="ic" style="background: var(--orange-doux); color: var(--orange)"><UiIcon name="users" :size="18" /></span><b>Non à jour</b></div><div class="big">{{ fmtNum(data.synthese.non_a_jour.n, 0) }} <small>clients</small></div><p class="muted">Dont {{ data.synthese.non_a_jour.en_attente }} en attente de confirmation</p></div>
    </div>

    <div v-if="vue === 'mois'" class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr)">
      <div class="card">
        <div class="row wrap"><div><h2>Paiements de {{ moisNom(mois) }}</h2><p class="muted">Chaque envoi Mobile Money attend confirmation.</p></div>
          <span class="right"><UiTabs v-model="onglet" :items="[{ key: 'En attente', label: 'À confirmer', count: compte('En attente') }, { key: 'Payé', label: 'Payés', count: compte('Payé') }, { key: 'Échoué', label: 'Échoués', count: compte('Échoué') }]" /></span></div>
        <div class="tw"><table class="tbl"><thead><tr><th>Client</th><th>Opérateur</th><th>Référence</th><th>Envoyé le</th><th /></tr></thead><tbody>
          <tr v-for="p in liste.slice(0, 40)" :key="p.id_paiy" class="click" :class="{ sel: choisi === p.id_paiy }" @click="choisi = p.id_paiy">
            <td><span class="row"><UiAv :user="p.client?.utilisateur" :size="32" /><span><b>{{ nomCourt(p.client?.utilisateur) }} · {{ p.client?.quartiers?.[0]?.nom_quart }}</b><p class="muted">{{ p.numero_envoi }}</p></span></span></td>
            <td><span class="badge" :class="p.operateur === 'Flooz' ? 'b-bleu' : 'b-jaune'">{{ p.operateur }}</span></td><td class="small">{{ p.reference }}</td><td>{{ fmtRelatif(p.date_envoi) }}</td><td><UiIcon name="chevR" :size="15" /></td></tr>
        </tbody></table></div>
        <p v-if="!liste.length" class="empty">Aucun paiement dans cette catégorie.</p>
        <p class="muted">{{ Math.min(40, liste.length) }} envois sur {{ liste.length }} affichés</p>
      </div>

      <div v-if="courant" class="card">
        <div class="row"><UiAv :user="courant.client?.utilisateur" :size="44" /><div><b>{{ nomCourt(courant.client?.utilisateur) }}</b><p class="muted">Client · {{ courant.client?.quartiers?.[0]?.nom_quart }}</p></div><UiBadge class="right" :status="courant.statut_pay" /></div>
        <div class="card sapin"><span class="eyebrow" style="color: #b9cdbd">{{ moisLabel(courant.mois_concerne).toUpperCase() }}</span><div style="font: 800 32px Fustat; color: var(--jaune)">{{ fmtMoney(courant.montant) }}</div><p class="small" style="color: #b9cdbd">envoyés le {{ fmtJour(courant.date_envoi) }}</p></div>
        <div class="row"><UiIcon name="phone" :size="15" /><span class="muted">Opérateur</span><span class="badge right" :class="courant.operateur === 'Flooz' ? 'b-bleu' : 'b-jaune'">{{ courant.operateur }}</span></div>
        <div class="row"><UiIcon name="phone" :size="15" /><span class="muted">Envoyé depuis</span><b class="right">{{ courant.numero_envoi }}</b></div>
        <div class="row"><UiIcon name="file" :size="15" /><span class="muted">Référence</span><b class="right">{{ courant.reference }}</b></div>
        <div class="alert gris"><UiIcon name="info" :size="16" />Cherchez cette référence dans les SMS du téléphone de l’agence ({{ '+228 90 00 12 34' }}).</div>
        <div v-if="reclamation" class="alert orange"><UiIcon name="message" :size="16" />Ce client a ouvert une réclamation : « {{ titreReclamation(reclamation) }} ».</div>
        <template v-if="courant.statut_pay === 'En attente'">
          <div class="row" style="margin-top: auto"><button class="btn r" :disabled="busy" @click="decider('refuser')">Refuser</button><button class="btn p grow" :disabled="busy" @click="decider('confirmer')"><UiIcon name="check" :size="15" />Confirmer le paiement</button></div>
          <p class="muted center">Confirmé : « Payé », le reçu s’imprime. Refusé : « Échoué », le client peut réessayer.</p>
        </template>
        <p v-else class="muted" style="margin-top: auto">Paiement traité le {{ fmtJour(courant.date_confirmation) }}.</p>
      </div>
      <div v-else class="card"><p class="empty">Aucun paiement sélectionné.</p></div>
    </div>

    <div v-else class="card">
      <h2>Clients non à jour en {{ moisNom(mois) }}</h2><p class="muted">Pas de paiement confirmé pour ce mois.</p>
      <div class="tw"><table class="tbl"><thead><tr><th>Client</th><th>Quartier</th><th>Téléphone</th></tr></thead><tbody>
        <tr v-for="c in data.impayes.slice(0, 60)" :key="c.id_client"><td><span class="row"><UiAv :user="c.utilisateur" :size="30" /><b>{{ nomComplet(c.utilisateur) }}</b></span></td><td>{{ c.quartiers?.[0]?.nom_quart || '—' }}</td><td>{{ c.utilisateur?.tel }}</td></tr>
      </tbody></table></div>
      <p v-if="!data.impayes.length" class="empty">Tous les clients sont à jour.</p>
    </div>
  </UiState>
</template>
