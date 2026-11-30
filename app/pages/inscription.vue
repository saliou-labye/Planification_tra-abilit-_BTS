<script setup>
definePageMeta({ layout: 'auth' })
const api = useApi()
const { register } = useAuth()
const quartiers = ref([])
const f = reactive({ nom_utilisateur: '', prenom_utilisateur: '', tel: '', email: '', mot_de_passe: '', confirmation: '', id_quart: '' })
const erreur = ref('')
const busy = ref(false)

onMounted(async () => {
  try { quartiers.value = await api('/quartiers') } catch (e) { erreur.value = e.message }
})
const choisi = computed(() => quartiers.value.find((q) => q.id_quart === f.id_quart))
const prochaines = computed(() => {
  const l = choisi.value?.prochaines_collectes || []
  if (!l.length) return choisi.value ? 'Aucun passage planifié pour le moment.' : ''
  const [a, b] = l
  return `Prochaine collecte à ${choisi.value.nom_quart} : ${estAujourdhui(a) ? 'aujourd’hui' : fmtJourLong(a)}${b ? `, puis ${fmtJourLong(b)}` : ''}.`
})

const envoyer = async () => {
  erreur.value = ''
  if (f.mot_de_passe !== f.confirmation) return (erreur.value = 'La confirmation du mot de passe ne correspond pas.')
  busy.value = true
  try {
    const { confirmation, ...corps } = f
    await navigateTo(await register(corps))
  } catch (e) {
    erreur.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="authcard">
    <span class="eyebrow">Inscription client</span>
    <h1>Créer mon compte</h1>
    <p class="muted" style="margin-bottom: 18px">Les comptes des collecteurs, contrôleurs, service de tri et partenaires sont créés par l’administrateur.</p>
    <form class="form" @submit.prevent="envoyer">
      <div class="grid g2">
        <label class="field"><span>Nom</span><span class="inp"><UiIcon name="user" :size="16" /><input v-model="f.nom_utilisateur" placeholder="Kpodo" required /></span></label>
        <label class="field"><span>Prénom</span><input v-model="f.prenom_utilisateur" placeholder="Ama" required /></label>
      </div>
      <label class="field"><span>Téléphone</span><span class="inp"><UiIcon name="phone" :size="16" /><input v-model="f.tel" placeholder="+228 90 12 34 56" maxlength="15" required /></span></label>
      <label class="field"><span>Adresse mail</span><span class="inp"><UiIcon name="mail" :size="16" /><input v-model="f.email" type="email" placeholder="ama.k@exemple.tg" required /></span></label>
      <div class="grid g2">
        <label class="field"><span>Mot de passe</span><span class="inp"><UiIcon name="lock" :size="16" /><input v-model="f.mot_de_passe" type="password" minlength="8" placeholder="8 caractères min." required /></span></label>
        <label class="field"><span>Confirmation</span><span class="inp"><UiIcon name="lock" :size="16" /><input v-model="f.confirmation" type="password" minlength="8" required /></span></label>
      </div>
      <label class="field"><span>Votre quartier</span>
        <span class="inp"><UiIcon name="building" :size="16" />
          <select v-model="f.id_quart" required><option value="" disabled>Choisir mon quartier…</option><option v-for="q in quartiers" :key="q.id_quart" :value="q.id_quart">{{ q.nom_quart }}</option></select></span>
        <span v-if="prochaines" class="hint">{{ prochaines }}</span>
      </label>
      <div v-if="erreur" class="alert rouge">{{ erreur }}</div>
      <button class="btn y block lg" :disabled="busy">Créer mon compte<UiIcon name="arrowR" :size="16" /></button>
    </form>
    <p class="muted center" style="margin-top: 18px">Déjà un compte ? <NuxtLink to="/connexion" style="color: var(--vert); font-weight: 800">Se connecter</NuxtLink></p>
  </div>
</template>
