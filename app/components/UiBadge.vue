<script setup>
const props = defineProps({ status: String })
const COULEURS = {
  'Planifiée': 'jaune', 'En cours': 'orange', 'Effectuée': 'vert', 'Réceptionnée': 'violet', 'Annulée': 'rouge',
  'En attente': 'jaune', 'Payé': 'vert', 'Échoué': 'rouge',
  'Ouverte': 'jaune', 'En traitement': 'orange', 'Clôturée': 'violet',
  'Signalé': 'jaune', 'En vérification': 'orange', 'Confirmé': 'vert', 'Rejeté': 'gris', 'Résolu': 'vert',
  'Déclaré': 'jaune', 'Acheté': 'vert', 'Refusé': 'rouge', 'Vendu': 'violet', 'Transformé': 'violet',
}
</script>

<template>
  <span class="badge" :class="`b-${COULEURS[status] || 'gris'}`"><i />{{ status || '—' }}</span>
</template>