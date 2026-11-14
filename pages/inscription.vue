<script setup>
definePageMeta({ layout: 'auth' })
const api = useApi()
const { register } = useAuth()
const { data: quartiers } = useLoad(() => api('/quartiers'))
const f = reactive({ nom_utilisateur: '', prenom_utilisateur: '', tel: '', email: '', mot_de_passe: '', id_quart: '' })
const erreur = ref('')

const envoyer = async () => {
  erreur.value = ''
  try { await navigateTo(await register(f)) } catch (e) { erreur.value = e.message }
}
</script>

<template>
  <div class="box">
    <div>
      <h1>Créer mon compte</h1>
      <p class="muted">Choisissez votre quartier : le camion vient à vous.</p>
    </div>
    <form class="form" @submit.prevent="envoyer">
      <div class="grid g2">
        <label class="field"><span>Prénom</span><input v-model="f.prenom_utilisateur" required /></label>
        <label class="field"><span>Nom</span><input v-model="f.nom_utilisateur" required /></label>
      </div>
      <label class="field"><span>Téléphone</span><input v-model="f.tel" type="tel" required /></label>
      <label class="field"><span>Adresse e-mail</span><input v-model="f.email" type="email" required autocomplete="email" /></label>
      <label class="field"><span>Mot de passe (8 caractères minimum)</span><input v-model="f.mot_de_passe" type="password" minlength="8" required autocomplete="new-password" /></label>
      <label class="field">
        <span>Quartier</span>
        <select v-model="f.id_quart" required>
          <option value="" disabled>Choisir…</option>
          <option v-for="q in quartiers || []" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }}</option>
        </select>
      </label>
      <div v-if="erreur" class="alert">{{ erreur }}</div>
      <button class="btn y block" type="submit">Créer mon compte</button>
    </form>
    <p class="muted">Déjà inscrit ? <NuxtLink to="/connexion" style="color: var(--vert); font-weight: 700">Se connecter</NuxtLink></p>
  </div>
</template>