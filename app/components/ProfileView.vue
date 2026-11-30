<script setup>
/** Page « Mon profil » commune aux six espaces (le bloc du milieu change selon le rôle). */
const api = useApi()
const { user, role, logout } = useAuth()
const { busy, run } = useAction()
const me = useState('me', () => null)

const infos = reactive({ nom_utilisateur: '', prenom_utilisateur: '', tel: '', email: '' })
watch(user, (u) => { if (u) Object.assign(infos, { nom_utilisateur: u.nom_utilisateur, prenom_utilisateur: u.prenom_utilisateur, tel: u.tel, email: u.email }) }, { immediate: true })
const mdp = reactive({ mot_de_passe_actuel: '', mot_de_passe: '', mot_de_passe_confirmation: '' })
const ouvert = ref(false)

const quartier = ref(null)
onMounted(async () => { try { quartier.value = (await api('/me')).quartier } catch { /* facultatif */ } })

const depuis = computed(() => (user.value?.date_creation ? `depuis ${fmtMoisAnnee(user.value.date_creation).toLowerCase()}` : ''))
const enregistrer = async () => {
  const res = await run(() => api('/profil', { method: 'PUT', body: { ...infos } }), 'Profil mis à jour.')
  if (res && typeof res === 'object') user.value = res
}
const changer = async () => {
  if (mdp.mot_de_passe !== mdp.mot_de_passe_confirmation) return useToast().err('La confirmation ne correspond pas.')
  const ok = await run(() => api('/profil/mot-de-passe', { method: 'PUT', body: { ...mdp } }), 'Mot de passe modifié.')
  if (ok) { Object.assign(mdp, { mot_de_passe_actuel: '', mot_de_passe: '', mot_de_passe_confirmation: '' }); ouvert.value = false }
}
const sexe = computed(() => (role.value === 'client' ? 'Client' : ROLE_LABEL[role.value]))
</script>

<template>
  <PageHead eyebrow="Compte" title="Mon profil" />
  <div class="grid g-side">
    <div class="card" style="align-items: center; text-align: center">
      <UiAv :user="user" :size="84" dark />
      <h2>{{ nomComplet(user) }}</h2>
      <p class="muted">{{ sexe }} {{ depuis }}</p>
      <span class="badge b-vert"><UiIcon :name="ROLE_ICON[role]" :size="13" />{{ ROLE_LABEL[role] }}</span>
      <hr class="sep" />
      <div class="col" style="width: 100%; text-align: left; gap: 12px">
        <div class="row"><UiIcon name="mail" :size="16" /><span class="muted">Mail</span><b class="right small">{{ user?.email }}</b></div>
        <div class="row"><UiIcon name="phone" :size="16" /><span class="muted">Téléphone</span><b class="right small">{{ user?.tel }}</b></div>
        <div v-if="quartier" class="row"><UiIcon name="building" :size="16" /><span class="muted">Quartier</span><b class="right small">{{ quartier.nom_quart }}</b></div>
      </div>
      <p v-if="role !== 'client'" class="muted" style="margin-top: auto; padding-top: 20px">Votre compte a été créé par l’administrateur.</p>
      <button class="btn block" style="margin-top: auto" @click="logout"><UiIcon name="logout" :size="16" />Se déconnecter</button>
    </div>

    <div class="col" style="gap: 16px">
      <form class="card" @submit.prevent="enregistrer">
        <div class="row"><h3>Informations personnelles</h3><button class="btn p sm right" :disabled="busy"><UiIcon name="check" :size="14" />Enregistrer</button></div>
        <div class="grid g2">
          <label class="field"><span>Nom</span><input v-model="infos.nom_utilisateur" required /></label>
          <label class="field"><span>Prénom</span><input v-model="infos.prenom_utilisateur" required /></label>
          <label class="field"><span>Téléphone</span><span class="inp"><UiIcon name="phone" :size="16" /><input v-model="infos.tel" required /></span></label>
          <label class="field"><span>Adresse mail</span><span class="inp"><UiIcon name="mail" :size="16" /><input v-model="infos.email" type="email" required /></span></label>
        </div>
      </form>

      <div v-if="role === 'client'" class="card">
        <h3>Mon quartier</h3>
        <p class="muted">Vous êtes rattaché à un seul quartier (RG-03). Pour en changer, contactez l’agence.</p>
        <div class="row"><span class="chip on"><UiIcon name="pin" :size="14" />{{ quartier?.nom_quart || '—' }}</span></div>
      </div>
      <div v-if="role === 'collecteur'" class="card">
        <h3>Mon affectation</h3><p class="muted">Décidée par l’administrateur.</p>
        <div class="grid g2">
          <div class="card sapin tight"><div class="row"><UiIcon name="pin" /><div><b>{{ quartier?.nom_quart || 'Aucun quartier' }}</b><p class="small" style="color: #c9dccd">Un seul quartier à la fois (RG-04)</p></div></div></div>
          <div class="card tendre tight"><div class="row"><UiIcon name="truck" /><div><b>Le véhicule change</b><p class="small">Il est indiqué sur chaque collecte</p></div></div></div>
        </div>
      </div>

      <div class="card">
        <h3>Sécurité</h3>
        <div class="row"><span class="wi" style="background: var(--gris-doux); color: var(--encre-douce); width: 38px; height: 38px"><UiIcon name="lock" :size="17" /></span><div><b>Mot de passe</b><p class="muted">Choisissez un mot de passe de 8 caractères minimum.</p></div><button class="btn sm right" @click="ouvert = !ouvert">{{ ouvert ? 'Annuler' : 'Changer' }}</button></div>
        <form v-if="ouvert" class="form" @submit.prevent="changer">
          <label class="field"><span>Mot de passe actuel</span><input v-model="mdp.mot_de_passe_actuel" type="password" required /></label>
          <div class="grid g2">
            <label class="field"><span>Nouveau mot de passe</span><input v-model="mdp.mot_de_passe" type="password" minlength="8" required /></label>
            <label class="field"><span>Confirmation</span><input v-model="mdp.mot_de_passe_confirmation" type="password" minlength="8" required /></label>
          </div>
          <button class="btn d" :disabled="busy">Modifier le mot de passe</button>
        </form>
      </div>
    </div>
  </div>
</template>
