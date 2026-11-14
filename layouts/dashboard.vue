<script setup>
const { user, role, logout } = useAuth()
const route = useRoute()
const menu = computed(() => NAV[role.value] || [])
const accueil = computed(() => ROLE_HOME[role.value])
const actif = (to) => (to === accueil.value ? route.path === to : route.path === to || route.path.startsWith(to + '/'))
</script>

<template>
  <div class="shell">
    <aside class="side">
      <NuxtLink :to="accueil" class="logo"><b><UiIcon name="recycle" style="color: #fff" /></b> EcoTri</NuxtLink>
      <NuxtLink v-for="m in menu" :key="m.to" :to="m.to" class="nav" :class="{ on: actif(m.to) }">
        <UiIcon :name="m.icon" /> {{ m.label }}
      </NuxtLink>
      <div class="bas">
        <button class="nav btn" style="width: 100%; justify-content: flex-start; background: transparent; border: 0" @click="logout">
          <UiIcon name="out" /> Déconnexion
        </button>
      </div>
    </aside>

    <div class="main">
      <header class="top">
        <div>
          <small>{{ ROLE_LABEL[role] }}</small>
          <h1>{{ route.meta.title }}</h1>
        </div>
        <div class="who">
          <span class="nom">{{ nomComplet(user) }}</span>
          <div class="avatar">{{ initiales(user) }}</div>
        </div>
      </header>
      <main class="content"><slot /></main>
    </div>

    <nav class="tabs" aria-label="Navigation">
      <NuxtLink v-for="m in menu.slice(0, 5)" :key="m.to" :to="m.to" :class="{ on: actif(m.to) }" :aria-label="m.label">
        <UiIcon :name="m.icon" /><span v-if="actif(m.to)">{{ m.label }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>