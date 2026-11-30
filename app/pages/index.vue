<script setup>
const api = useApi()
const { token } = useAuth()
const apercu = ref(null)
const quartiers = ref([])
const parametres = ref(null)
onMounted(async () => {
  try { [apercu.value, quartiers.value, parametres.value] = await Promise.all([api('/apercu'), api('/quartiers'), api('/parametres')]) } catch { /* la page reste lisible sans ces chiffres */ }
})
const etapes = [
  { t: 'Vous jetez tout dans une poubelle', d: 'Pas besoin de trier chez vous : sachets, bouteilles, restes de repas, tout va dans la même poubelle.', ic: 'trash' },
  { t: 'Le collecteur passe', d: 'Il passe dans votre quartier aux dates prévues. Vous voyez le prochain passage dans l’application.', ic: 'truck' },
  { t: 'Le centre de tri sépare', d: 'Les trieurs séparent le plastique, le métal, le papier, le verre et l’organique.', ic: 'recycle' },
  { t: 'Tout est valorisé', d: 'Vendu à des partenaires qui recyclent, ou transformé en fumier pour les champs.', ic: 'leaf' },
]
const services = [
  { t: 'Le passage du camion', d: 'Les dates de collecte de votre quartier et leur statut, en direct.', ic: 'calendar', tag: 'En cours', c: 'var(--vert-doux)' },
  { t: 'La facture du mois', d: 'Payez en un geste par Mobile Money. Le reçu s’imprime après confirmation.', ic: 'receipt', tag: '', c: 'var(--jaune-doux)' },
  { t: 'Signaler une voie polluée', d: 'Placez un repère sur la carte : un contrôleur de l’agence viendra vérifier.', ic: 'alert', tag: 'Dépôt sauvage', c: 'var(--rouge-doux)' },
  { t: 'Vendre vos déchets triés', d: 'Bouteilles, ferraille, carton : le centre de tri pèse le poids réel avant d’acheter.', ic: 'recycle', tag: 'Plastique', c: 'var(--violet-doux)' },
]
</script>

<template>
  <div class="pub">
    <div class="bar-top">
      <UiLogo />
      <nav><a href="#comment">Comment ça marche</a><a href="#services">Services</a><a href="#quartiers">Quartiers</a><a href="#contact">Contact</a></nav>
      <template v-if="token"><NuxtLink to="/connexion" class="btn d sm">Mon espace</NuxtLink></template>
      <template v-else><NuxtLink to="/connexion" class="btn sm">Se connecter</NuxtLink><NuxtLink to="/inscription" class="btn d sm">Créer un compte</NuxtLink></template>
    </div>

    <section class="hero">
      <div>
        <span class="tagx">Lomé · Collecte des ordures ménagères</span>
        <h1>Vos ordures collectées, triées et valorisées.</h1>
        <p class="lead">Suivez le passage du camion dans votre quartier, payez la facture du mois et signalez les voies polluées, depuis votre téléphone.</p>
        <div class="row wrap"><NuxtLink to="/inscription" class="btn y lg">Créer mon compte<UiIcon name="arrowR" :size="16" /></NuxtLink><a href="#comment" class="btn ghost lg">Voir comment ça marche</a></div>
        <div class="stats">
          <div><b>{{ apercu ? fmtNum(apercu.foyers, 0) : '—' }}</b><small>foyers abonnés</small></div>
          <div><b>{{ apercu?.quartiers ?? '—' }}</b><small>quartiers desservis</small></div>
          <div><b>{{ apercu ? fmtNum(apercu.tonnes_mois, 1) + ' t' : '—' }}</b><small>triées ce mois</small></div>
        </div>
      </div>
      <UiRoad />
    </section>

    <section id="comment" class="sec">
      <span class="eyebrow">Comment ça marche</span>
      <h2>De votre poubelle au recyclage, en 4 étapes</h2>
      <div class="grid g4">
        <div v-for="(e, i) in etapes" :key="i" class="step4"><span class="no">{{ i + 1 }}</span><b>{{ e.t }}</b><span class="wi" style="background: var(--vert-doux); color: var(--vert); width: 54px; height: 54px; border-radius: 16px"><UiIcon :name="e.ic" :size="26" /></span><p class="muted">{{ e.d }}</p></div>
      </div>
    </section>

    <section id="services" class="sec">
      <span class="eyebrow">Ce que vous pouvez faire</span>
      <h2>Tout se fait depuis votre téléphone</h2>
      <div class="grid g4">
        <div v-for="s in services" :key="s.t" class="step4" style="min-height: 210px"><span class="wi" :style="{ background: s.c, color: 'var(--sapin)', width: '38px', height: '38px' }"><UiIcon :name="s.ic" :size="19" /></span><b>{{ s.t }}</b><p class="muted">{{ s.d }}</p>
          <b v-if="s.t === 'La facture du mois'" style="font: 800 24px Fustat">{{ fmtMoney(parametres?.montant_mensuel) }}</b></div>
      </div>
    </section>

    <section id="quartiers" class="cta">
      <div><h2>Votre quartier est-il desservi ?</h2><p class="muted" style="color: #3d5a32; margin-bottom: 16px">{{ quartiers.length }} quartiers de Lomé sont déjà couverts. Créez votre compte et choisissez le vôtre.</p><NuxtLink to="/inscription" class="btn d lg">Créer mon compte<UiIcon name="arrowR" :size="16" /></NuxtLink></div>
      <div class="row wrap" style="gap: 8px"><span v-for="q in quartiers" :key="q.id_quart" class="chip"><UiIcon name="pin" :size="13" />{{ q.nom_quart }}</span></div>
    </section>

    <footer id="contact"><UiLogo /><span>© {{ new Date().getFullYear() }} · Agence de salubrité de Lomé MIWODEKA </span>
      <span class="links"><NuxtLink to="/connexion">Se connecter</NuxtLink><NuxtLink to="/inscription">Créer un compte</NuxtLink><span>97848660</span></span></footer>
  </div>
</template>
