<script setup>
definePageMeta({ layout: 'auth' })
const { login } = useAuth()
const f = reactive({ email: '', mot_de_passe: '' })
const voir = ref(false)
const erreur = ref('')
const busy = ref(false)

const envoyer = async () => {
  busy.value = true
  erreur.value = ''
  try {
    await navigateTo(await login({ ...f }))
  } catch (e) {
    erreur.value = e.message
  } finally {
    busy.value = false
  }
}
const ROLES = [['client', 'user'], ['collecteur', 'truck'], ['controlleur', 'alert'], ['service_trie', 'building'], ['partenaire', 'cart'], ['admin', 'shield']]
</script>

<template>
  <div class="authcard">
    <span class="eyebrow">Espace membre · la même page pour les 6 rôles</span>
    <h1>Connexion</h1>
    <p class="muted" style="margin-bottom: 18px">Un seul accès pour tout le monde. Une fois connecté, vous arrivez directement dans votre espace.</p>
    <form class="form" @submit.prevent="envoyer">
      <label class="field"><span>Adresse mail</span><span class="inp"><UiIcon name="mail" :size="17" /><input v-model="f.email" type="email" placeholder="ama.k@exemple.tg" required autocomplete="username" /></span></label>
      <label class="field"><span>Mot de passe</span>
        <span class="inp"><UiIcon name="lock" :size="17" /><input v-model="f.mot_de_passe" :type="voir ? 'text' : 'password'" placeholder="••••••••••" required autocomplete="current-password" />
          <button type="button" class="after" aria-label="Afficher le mot de passe" @click="voir = !voir"><UiIcon name="eye" :size="18" /></button></span>
      </label>
      <div v-if="erreur" class="alert rouge">{{ erreur }}</div>
      <button class="btn y block lg" :disabled="busy">Se connecter<UiIcon name="arrowR" :size="16" /></button>
    </form>
    <div style="margin-top: 20px"><span class="eyebrow">Qui se connecte ici</span>
      <div class="roles" style="margin-top: 8px"><span v-for="[r, ic] in ROLES" :key="r" class="chip"><UiIcon :name="ic" :size="14" />{{ ROLE_LABEL[r] }}</span></div>
    </div>
    <p class="muted center" style="margin-top: 18px">Pas encore de compte ? <NuxtLink to="/inscription" style="color: var(--vert); font-weight: 800">Créer un compte client</NuxtLink></p>
  </div>
</template>
