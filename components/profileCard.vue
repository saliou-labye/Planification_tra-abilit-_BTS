<script setup>
const { user, role, logout } = useAuth()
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
    <hr class="sep" />
    <div class="grid g2">
      <div><p class="muted">E-mail</p><p>{{ user?.email }}</p></div>
      <div><p class="muted">Téléphone</p><p>{{ user?.tel }}</p></div>
    </div>
    <div><button class="btn r" @click="logout">Se déconnecter</button></div>
  </UiCard>
</template>