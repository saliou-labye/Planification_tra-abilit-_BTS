<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => {
  const [utilisateurs, quartiers] = await Promise.all([api('/utilisateurs'), api('/quartiers')])
  return { equipe: utilisateurs.filter((u) => u.role !== 'client'), clients: utilisateurs.filter((u) => u.role === 'client').length, quartiers }
})
const AGENTS = ['collecteur', 'controlleur', 'service_trie', 'partenaire', 'admin']
const onglet = ref('tous')
const recherche = ref('')
const choisi = ref(null)
const creation = ref(false)
const f = reactive({ role: 'collecteur', prenom_utilisateur: '', nom_utilisateur: '', tel: '', email: '', mot_de_passe: '', id_quart: '' })

const compte = (r) => (data.value?.equipe || []).filter((u) => u.role === r).length
const onglets = computed(() => [
  { key: 'tous', label: 'Tous', count: data.value?.equipe.length },
  { key: 'collecteur', label: 'Collecteurs', count: compte('collecteur') }, { key: 'controlleur', label: 'Contrôleurs', count: compte('controlleur') },
  { key: 'service_trie', label: 'Service de tri', count: compte('service_trie') }, { key: 'partenaire', label: 'Partenaires', count: compte('partenaire') },
])
const liste = computed(() => (data.value?.equipe || []).filter((u) => (onglet.value === 'tous' || u.role === onglet.value)
  && (!recherche.value || `${nomComplet(u)} ${u.email} ${u.tel}`.toLowerCase().includes(recherche.value.toLowerCase()))))

const nouveau = () => { creation.value = true; choisi.value = null; Object.assign(f, { role: 'collecteur', prenom_utilisateur: '', nom_utilisateur: '', tel: '', email: '', mot_de_passe: '', id_quart: '' }) }
const choisir = (u) => {
  creation.value = false
  choisi.value = u
  const q = data.value.quartiers.find((x) => x.nom_quart === u.quartier)
  Object.assign(f, { role: u.role, prenom_utilisateur: u.prenom_utilisateur, nom_utilisateur: u.nom_utilisateur, tel: u.tel, email: u.email, mot_de_passe: '', id_quart: q?.id_quart || '' })
}
const affecter = async (idCollecteur) => {
  if (f.role === 'collecteur' && f.id_quart && idCollecteur) await api('/affectations', { method: 'POST', body: { id_quart: f.id_quart, id_collecteur: idCollecteur, date_: aujourdhui() } })
}
const enregistrer = async () => {
  const ok = await run(async () => {
    if (creation.value) {
      const { id_quart, ...corps } = f
      const cree = await api('/utilisateurs', { method: 'POST', body: corps })
      const id = (await api(`/utilisateurs?role=${f.role}`)).find((u) => u.id_utilisateur === cree.id_utilisateur)?.profil_id
      await affecter(id)
    } else {
      await api(`/utilisateurs/${choisi.value.id_utilisateur}`, { method: 'PUT', body: { nom_utilisateur: f.nom_utilisateur, prenom_utilisateur: f.prenom_utilisateur, tel: f.tel, email: f.email } })
      await affecter(choisi.value.profil_id)
    }
  }, creation.value ? 'Compte créé.' : 'Compte enregistré.')
  if (ok) { creation.value = false; choisi.value = null; reload() }
}
const basculer = async () => {
  const ok = await run(() => api(`/utilisateurs/${choisi.value.id_utilisateur}/actif`, { method: 'PATCH' }), choisi.value.actif ? 'Compte désactivé.' : 'Compte activé.')
  if (ok) { choisi.value = null; reload() }
}
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">Gestion</span><h1>Utilisateurs</h1></div>
    <div class="acts"><span class="inp" style="width: 280px"><UiIcon name="search" :size="16" /><input v-model="recherche" placeholder="Nom, e-mail, téléphone…" /></span><button class="btn p lg" @click="nouveau"><UiIcon name="plus" :size="16" />Nouveau compte</button></div>
  </div>

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.5fr) minmax(310px, 1fr)">
      <div class="card">
        <UiTabs v-model="onglet" :items="onglets" />
        <div class="tw"><table class="tbl"><thead><tr><th>Utilisateur</th><th>Rôle</th><th>Quartier</th><th>Statut</th><th /></tr></thead><tbody>
          <tr v-for="u in liste" :key="u.id_utilisateur" class="click" :class="{ sel: choisi?.id_utilisateur === u.id_utilisateur }" @click="choisir(u)">
            <td><span class="row"><UiAv :user="u" :size="34" /><span><b>{{ nomComplet(u) }}</b><p class="muted">{{ u.email }}</p></span></span></td>
            <td><span class="chip"><UiIcon :name="ROLE_ICON[u.role]" :size="14" />{{ ROLE_LABEL[u.role] }}</span></td><td>{{ u.quartier || '—' }}</td>
            <td><UiBadge :status="u.actif ? 'Actif' : 'Inactif'" /></td><td><UiIcon name="chevR" :size="15" /></td></tr>
        </tbody></table></div>
        <p v-if="!liste.length" class="empty">Aucun compte.</p>
        <div class="alert gris"><UiIcon name="info" :size="16" />Les {{ fmtNum(data.clients, 0) }} clients créent leur compte eux-mêmes. Ici, vous gérez les comptes de l’équipe et des partenaires.</div>
      </div>

      <form v-if="choisi || creation" class="card" @submit.prevent="enregistrer">
        <div v-if="choisi" class="row"><UiAv :user="choisi" :size="46" /><div><h3>{{ nomComplet(choisi) }}</h3><p class="muted">{{ ROLE_LABEL[choisi.role] }}{{ choisi.quartier ? ' · ' + choisi.quartier : '' }}</p></div><UiBadge class="right" :status="choisi.actif ? 'Actif' : 'Inactif'" /></div>
        <div v-else><span class="eyebrow">Nouveau</span><h3>Créer un compte</h3></div>
        <div class="grid g2">
          <label class="field"><span>Nom</span><input v-model="f.nom_utilisateur" required /></label>
          <label class="field"><span>Prénom</span><input v-model="f.prenom_utilisateur" required /></label>
        </div>
        <label class="field"><span>Téléphone</span><span class="inp"><UiIcon name="phone" :size="16" /><input v-model="f.tel" maxlength="15" required /></span></label>
        <label class="field"><span>E-mail</span><span class="inp"><UiIcon name="mail" :size="16" /><input v-model="f.email" type="email" required /></span><span class="hint">Une adresse ne sert qu’à un seul compte (RG-02).</span></label>
        <label v-if="creation" class="field"><span>Mot de passe</span><input v-model="f.mot_de_passe" type="password" minlength="8" required /></label>
        <div><span class="lbl">Rôle</span>
          <div class="row wrap" style="margin-top: 6px"><button v-for="r in AGENTS" :key="r" type="button" class="chip" :class="{ on: f.role === r }" :disabled="!creation" @click="creation && (f.role = r)"><UiIcon :name="f.role === r ? 'check' : ROLE_ICON[r]" :size="13" />{{ ROLE_LABEL[r] }}</button></div>
          <p class="hint" style="margin-top: 6px">Après l'inscription, veillez donner le mot de passe et l'email du compte à l'utilisateur.</p></div>
        <label v-if="f.role === 'collecteur'" class="field"><span>Quartier d’affectation</span><span class="inp"><UiIcon name="building" :size="16" /><select v-model="f.id_quart"><option value="">Aucun pour le moment</option><option v-for="q in data.quartiers" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }}</option></select></span><span class="hint">Un seul quartier à la fois.</span></label>
        <div class="row" style="margin-top: auto"><button v-if="choisi" type="button" class="btn r" :disabled="busy" @click="basculer">{{ choisi.actif ? 'Désactiver' : 'Activer' }}</button><button class="btn p grow" :disabled="busy"><UiIcon name="check" :size="15" />Enregistrer</button></div>
      </form>
      <div v-else class="card"><p class="empty">Choisissez un compte dans la liste, ou créez-en un nouveau.</p></div>
    </div>
  </UiState>
</template>
