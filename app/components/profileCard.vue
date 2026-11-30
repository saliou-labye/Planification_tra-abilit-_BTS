<script setup>
/** Profil de l'utilisateur connecté : modification des informations et du mot de passe (RF-04). */
const api = useApi()
const { user, role, logout } = useAuth()
const { busy, run } = useAction()

const infos = reactive({ nom_utilisateur: '', prenom_utilisateur: '', tel: '', email: '' })
watch(user, (u) => {
  if (u) Object.assign(infos, { nom_utilisateur: u.nom_utilisateur, prenom_utilisateur: u.prenom_utilisateur, tel: u.tel, email: u.email })
}, { immediate: true })

const mdp = reactive({ mot_de_passe_actuel: '', mot_de_passe: '', mot_de_passe_confirmation: '' })

const enregistrer = async () => {
  const res = await run(() => api('/profil', { method: 'PUT', body: { ...infos } }), 'Profil mis à jour.')
  if (res && typeof res === 'object') user.value = res
}
const changerMotDePasse = async () => {
  const ok = await run(() => api('/profil/mot-de-passe', { method: 'PUT', body: { ...mdp } }), 'Mot de passe modifié.')
  if (ok) Object.assign(mdp, { mot_de_passe_actuel: '', mot_de_passe: '', mot_de_passe_confirmation: '' })
}
</script>

<template>
  <UiCard title="Mon profil">
    <div class="row">
      <div class="avatar" style="width: 56px; height: 56px; font-size: 18px">{{ initiales(user) }}</div>
      <div>
        <h3>{{ nomComplet(user) }}</h3>
        <p class="muted">{{ ROLE_LABEL[role] }}</p>
      </div>
    </div>
  </UiCard>

  <div class="grid g2">
    <UiCard title="Mes informations">
      <form class="form" @submit.prevent="enregistrer">
        <div class="grid g2">
          <label class="field"><span>Prénom</span><input v-model="infos.prenom_utilisateur" required /></label>
          <label class="field"><span>Nom</span><input v-model="infos.nom_utilisateur" required /></label>
        </div>
        <label class="field"><span>Téléphone</span><input v-model="infos.tel" required /></label>
        <label class="field"><span>E-mail</span><input v-model="infos.email" type="email" required /></label>
        <button class="btn p" :disabled="busy">Enregistrer</button>
      </form>
    </UiCard>

    <UiCard title="Changer mon mot de passe">
      <form class="form" @submit.prevent="changerMotDePasse">
        <label class="field"><span>Mot de passe actuel</span><input v-model="mdp.mot_de_passe_actuel" type="password" required /></label>
        <label class="field"><span>Nouveau mot de passe (8 caractères minimum)</span><input v-model="mdp.mot_de_passe" type="password" minlength="8" required /></label>
        <label class="field"><span>Confirmer le nouveau mot de passe</span><input v-model="mdp.mot_de_passe_confirmation" type="password" minlength="8" required /></label>
        <button class="btn d" :disabled="busy">Modifier le mot de passe</button>
      </form>
    </UiCard>
  </div>

  <div><button class="btn r" @click="logout">Se déconnecter</button></div>
</template>
