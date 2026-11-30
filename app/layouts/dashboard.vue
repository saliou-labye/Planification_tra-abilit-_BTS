<script setup>
const route = useRoute()
const { user, role, logout } = useAuth()
const api = useApi()
const badges = useState('badges', () => ({}))

const menu = computed(() => NAV[role.value] || [])
const plat = computed(() => menu.value.flatMap((s) => s.items))
const accueil = computed(() => ROLE_HOME[role.value] || '/')
const actif = (to) => (to === accueil.value ? route.path === to : route.path === to || route.path.startsWith(to + '/'))
const profil = computed(() => `${accueil.value}/profil`)

/** Pastilles du menu : réclamations ouvertes, signalements à traiter, réceptions, etc. */
const chargerBadges = async () => {
  try {
    if (role.value === 'admin') {
      badges.value = { reclamations: (await api('/reclamations?statut=Ouverte')).length }
    } else if (role.value === 'controlleur') {
      const l = await api('/signalements')
      badges.value = { signalements: l.filter((s) => ['Signalé', 'En vérification', 'Confirmé'].includes(s.statut_signal)).length }
    } else if (role.value === 'service_trie') {
      const [c, d, t] = await Promise.all([api('/collectes?statut=Effectuée'), api('/dechets?statut=Déclaré'), api('/transactions?statut=À valider')])
      badges.value = { receptions: c.length, declares: d.length, transactions: t.length }
    }
  } catch { /* les pastilles sont facultatives */ }
}
onMounted(chargerBadges)
watch(() => route.path, chargerBadges)
</script>

<template>
  <div class="shell">
    <aside class="side">
      <div class="logo"><span class="sq"><UiIcon name="recycle" :size="21" /></span><span><b>EcoTri</b><small>{{ ROLE_LABEL[role] }}</small></span></div>
      <template v-for="s in menu" :key="s.titre">
        <div class="nav-t">{{ s.titre }}</div>
        <NuxtLink v-for="i in s.items" :key="i.to" :to="i.to" class="nav" :class="{ on: actif(i.to) }">
          <UiIcon :name="i.icon" :size="19" />{{ i.label }}
          <span v-if="i.badge && badges[i.badge]" class="cnt">{{ badges[i.badge] }}</span>
        </NuxtLink>
      </template>
      <div class="userbox">
        <NuxtLink :to="profil" style="display: flex; gap: 10px; align-items: center; min-width: 0"><UiAv :user="user" :size="38" dark /><span style="min-width: 0"><b>{{ nomCourt(user) }}</b><small>{{ ROLE_LABEL[role] }}</small></span></NuxtLink>
        <button title="Se déconnecter" @click="logout"><UiIcon name="logout" :size="19" /></button>
      </div>
    </aside>
    <main class="main"><slot /></main>
    <nav class="tabbar"><NuxtLink v-for="i in plat.slice(0, 5)" :key="i.to" :to="i.to" :class="{ on: actif(i.to) }"><UiIcon :name="i.icon" :size="20" />{{ i.label.split(' ')[0] }}</NuxtLink></nav>
  </div>
</template>
