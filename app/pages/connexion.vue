<script setup>
definePageMeta({ layout: 'auth' })
const { login } = useAuth()
const f = reactive({ email: '', mot_de_passe: '' })
const erreur = ref('')
const { busy, run } = useAction()

const envoyer = async () => {
  erreur.value = ''
  try { await navigateTo(await login(f)) } catch (e) { erreur.value = e.message }
}
</script>

<template>
  <div class="box">
    <div>
      <h1>Connexion</h1>
      <p class="muted">Accédez à votre espace EcoTri.</p>
    </div>
    <form class="form" @submit.prevent="envoyer">
      <label class="field"><span>Adresse e-mail</span><input v-model="f.email" type="email" required autocomplete="email" /></label>
      <label class="field"><span>Mot de passe</span><input v-model="f.mot_de_passe" type="password" required autocomplete="current-password" /></label>
      <div v-if="erreur" class="alert">{{ erreur }}</div>
      <button class="btn y block" type="submit">Se connecter</button>
    </form>
    <p class="muted">Pas encore de compte ? <NuxtLink to="/inscription" style="color: var(--vert); font-weight: 700">Créer mon compte</NuxtLink></p>
  </div>
</template>