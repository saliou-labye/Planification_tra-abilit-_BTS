<script setup>
/** Connexion et inscription : panneau vert à gauche, formulaire à droite. */
const route = useRoute()
const inscription = computed(() => route.path === '/inscription')
</script>

<template>
  <div class="auth">
    <aside class="panel">
      <div class="top"><NuxtLink to="/"><UiLogo clair /></NuxtLink><span class="loc"><UiIcon name="pin" :size="14" />Lomé · Togo</span></div>
      <div style="flex: 1; display: grid; place-items: center; min-height: 0"><UiRoad /></div>
      <h2 v-if="inscription">Choisissez votre quartier, le camion vient à <mark>vous.</mark></h2>
      <h2 v-else>De votre poubelle au <mark>recyclage.</mark></h2>
      <div class="feats">
        <template v-if="inscription">
          <div><span class="ico"><UiIcon name="pin" :size="18" /></span><span><b>Votre quartier</b>donne vos dates</span></div>
          <div><span class="ico" style="background: var(--jaune)"><UiIcon name="calendar" :size="18" /></span><span><b>Le calendrier</b>du camion</span></div>
          <div><span class="ico" style="background: #F2994A"><UiIcon name="recycle" :size="18" /></span><span><b>Vendez</b>vos déchets triés</span></div>
        </template>
        <template v-else>
          <div><span class="ico"><UiIcon name="truck" :size="18" /></span><span><b>Suivez le camion</b>de votre quartier</span></div>
          <div><span class="ico" style="background: var(--jaune)"><UiIcon name="receipt" :size="18" /></span><span><b>Payez la facture</b>du mois en un geste</span></div>
          <div><span class="ico" style="background: #F2994A"><UiIcon name="alert" :size="18" /></span><span><b>Signalez</b>une voie polluée</span></div>
        </template>
      </div>
    </aside>
    <section class="formside"><slot /></section>
  </div>
</template>
