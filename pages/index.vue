<script setup>
const api = useApi()
const { data: quartiers } = useLoad(() => api('/quartiers'))
const etapes = [
  ['1', 'Vous triez', 'Séparez plastique, verre, papier et métal chez vous.'],
  ['2', 'Le camion passe', 'Une collecte est planifiée dans votre quartier : consultez le calendrier.'],
  ['3', 'Le centre trie', 'Le service de tri réceptionne, pèse et classe les déchets.'],
  ['4', 'On valorise', 'Les déchets sont vendus à des partenaires ou transformés en fumier.'],
]
</script>

<template>
  <div>
    <section class="hero">
      <h1>Vos ordures collectées, triées et <em>valorisées.</em></h1>
      <p>Planifiez vos collectes, payez votre facture, signalez un problème et suivez vos déchets triés depuis votre téléphone.</p>
      <div class="row">
        <NuxtLink to="/inscription" class="btn y">Créer mon compte</NuxtLink>
        <NuxtLink to="/connexion" class="btn">Se connecter</NuxtLink>
      </div>
    </section>

    <section class="sect">
      <h2>De votre poubelle au recyclage, en 4 étapes</h2>
      <div class="grid g4">
        <div v-for="e in etapes" :key="e[0]" class="card">
          <div class="avatar">{{ e[0] }}</div>
          <h3>{{ e[1] }}</h3>
          <p class="muted">{{ e[2] }}</p>
        </div>
      </div>
    </section>

    <section class="sect">
      <div class="card" style="background: var(--tendre); border-color: var(--tendre)">
        <h2>Votre quartier est-il desservi ?</h2>
        <div class="row">
          <span v-for="q in quartiers || []" :key="q.id_quart" class="chip">{{ q.nom_quart }}</span>
          <span v-if="quartiers && !quartiers.length" class="muted">Les quartiers seront bientôt ajoutés.</span>
        </div>
      </div>
    </section>
  </div>
</template>