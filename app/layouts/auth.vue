<template>
  <div class="auth">
    <aside class="vis">
      <NuxtLink to="/" class="logo" style="color: #fff; padding: 0"><b style="background: var(--tendre)"><UiIcon name="recycle" style="color: var(--sapin)" /></b> EcoTri</NuxtLink>
      <div style="flex: 1" />
      <h1>De votre poubelle<br />au <em>recyclage.</em></h1>
      <p style="color: #CFE0D4">Planification, suivi et valorisation des collectes de déchets recyclables.</p>
    </aside>
    <div class="zone"><slot /></div>
  </div>
</template>