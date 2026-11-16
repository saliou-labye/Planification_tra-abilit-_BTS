<script setup>
definePageMeta({ layout: 'dashboard', title: 'Utilisateurs' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/utilisateurs'))
const filtre = ref('')
const lignes = computed(() => (data.value || []).filter((u) => !filtre.value || u.role === filtre.value))
const AGENTS = ['collecteur', 'controlleur', 'service_trie', 'partenaire', 'admin']
const f = reactive({ role: 'collecteur', prenom_utilisateur: '', nom_utilisateur: '', tel: '', email: '', mot_de_passe: '' })

const creer = async () => {
  const ok = await run(() => api('/utilisateurs', { method: 'POST', body: { ...f } }), 'Compte créé.')
  if (ok) { Object.assign(f, { prenom_utilisateur: '', nom_utilisateur: '', tel: '', email: '', mot_de_passe: '' }); reload() }
}
const supprimer = async (u) => {
  if (!confirm(`Supprimer le compte de ${nomComplet(u)} ?`)) return
  const ok = await run(() => api(`/utilisateurs/${u.id_utilisateur}`, { method: 'DELETE' }), 'Compte supprimé.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main">
      <UiCard title="Comptes">
        <template #action>
          <select v-model="filtre" class="btn sm" aria-label="Filtrer par rôle">
            <option value="">Tous les rôles</option>
            <option v-for="(l, r) in ROLE_LABEL" :key="r" :value="r">{{ l }}</option>
          </select>
        </template>
        <UiTable :columns="[{ key: 'nom', label: 'Nom' }, { key: 'email', label: 'E-mail' }, { key: 'role', label: 'Rôle' }, { key: 'act', label: '' }]" :rows="lignes.map((u) => ({ ...u, nom: nomComplet(u) }))" empty="Aucun compte.">
          <template #cell-role="{ value }">{{ ROLE_LABEL[value] || '—' }}</template>
          <template #cell-act="{ row }"><button class="btn sm r" @click="supprimer(row)">Supprimer</button></template>
        </UiTable>
      </UiCard>
      <UiCard title="Créer un compte agent">
        <form class="form" @submit.prevent="creer">
          <label class="field"><span>Rôle</span><select v-model="f.role"><option v-for="r in AGENTS" :key="r" :value="r">{{ ROLE_LABEL[r] }}</option></select></label>
          <div class="grid g2">
            <label class="field"><span>Prénom</span><input v-model="f.prenom_utilisateur" required /></label>
            <label class="field"><span>Nom</span><input v-model="f.nom_utilisateur" required /></label>
          </div>
          <label class="field"><span>Téléphone</span><input v-model="f.tel" required /></label>
          <label class="field"><span>E-mail</span><input v-model="f.email" type="email" required /></label>
          <label class="field"><span>Mot de passe</span><input v-model="f.mot_de_passe" type="password" minlength="8" required /></label>
          <button class="btn p" :disabled="busy">Créer le compte</button>
        </form>
      </UiCard>
    </div>
  </UiState>
</template>