<template>
  <div>
    <header class="pub-top">
      <NuxtLink to="/" class="logo" style="padding: 0"><b><UiIcon name="recycle" style="color: #fff" /></b> EcoTri</NuxtLink>
      <div class="right row">
        <NuxtLink to="/connexion" class="btn">Se connecter</NuxtLink>
        <NuxtLink to="/inscription" class="btn p">Créer un compte</NuxtLink>
      </div>
    </header>
    <slot />
  </div>
</template>
