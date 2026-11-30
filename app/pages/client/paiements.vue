<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const { busy, run } = useAction()
const toast = useToast()
const { data, loading, error, reload } = useLoad(async () => {
  const [payements, parametres, me] = await Promise.all([api('/payements'), api('/parametres'), api('/me')])
  return { payements, parametres, tel: me.utilisateur.tel }
})
const cle = moisCle()
const mois = ref(cle)
const f = reactive({ operateur: 'Flooz', numero_envoi: '', reference: '' })
watch(data, (d) => { if (d && !f.numero_envoi) f.numero_envoi = d.tel })

// Historique : le mois en cours (à payer) et tous les paiements déjà déclarés
const lignes = computed(() => {
  const existants = data.value?.payements || []
  const cles = [...new Set([cle, ...existants.map((p) => p.mois_concerne)])].sort((a, b) => b.split('/')[1] - a.split('/')[1] || b.split('/')[0] - a.split('/')[0])
  return cles.map((m) => {
    const p = existants.find((x) => x.mois_concerne === m)
    return p ? { ...p, statut: p.statut_pay } : { mois_concerne: m, statut: 'À payer', montant: data.value?.parametres.montant_mensuel }
  })
})
const courant = computed(() => lignes.value.find((l) => l.mois_concerne === mois.value))
const confirmes = computed(() => lignes.value.filter((l) => l.statut === 'Payé'))
const aRegulariser = computed(() => lignes.value.filter((l) => ['À payer', 'Échoué'].includes(l.statut)))
const peutPayer = computed(() => ['À payer', 'Échoué'].includes(courant.value?.statut))
const etapes = computed(() => {
  const s = courant.value?.statut
  const op = courant.value?.operateur || f.operateur
  return [
    { titre: 'Vous envoyez l’argent', sous: `Par ${op} à ${data.value?.parametres.numero_agence}`, etat: s === 'À payer' || s === 'Échoué' ? 'todo' : 'done' },
    { titre: 'En attente', sous: 'L’agence vérifie que l’argent est bien arrivé', etat: s === 'En attente' ? 'now' : s === 'Payé' ? 'done' : 'todo' },
    { titre: 'Payé', sous: 'Confirmé par l’agence : le reçu s’imprime', etat: s === 'Payé' ? 'done' : 'todo' },
  ]
})
const copier = async () => { try { await navigator.clipboard.writeText(data.value.parametres.numero_agence); toast.ok('Numéro copié.') } catch { toast.err('Copie impossible.') } }
const envoyer = async () => {
  const ok = await run(() => api('/payements', { method: 'POST', body: { mois_concerne: mois.value, ...f } }), 'Envoi déclaré : l’agence va le confirmer.')
  if (ok) { f.reference = ''; reload() }
}
const choisirMois = (m) => { mois.value = m; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>

<template>
  <PageHead eyebrow="Facture mensuelle" title="Paiements" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g-main" style="grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr)">
      <form class="card jaune" @submit.prevent="envoyer">
        <div class="row"><span class="eyebrow" style="color: var(--sapin)">Payer ma facture · {{ moisLabel(mois).toUpperCase() }}</span><b class="right" style="font: 800 28px Fustat; color: var(--sapin)">{{ fmtMoney(data.parametres.montant_mensuel) }}</b></div>
        <template v-if="peutPayer">
          <div class="row"><span class="wi" style="background: var(--sapin); width: 22px; height: 22px; border-radius: 50%">1</span><b style="color: var(--sapin)">Envoyez {{ fmtMoney(data.parametres.montant_mensuel) }} au numéro de l’agence</b></div>
          <div class="card tight" style="background: #fff">
            <div class="row"><span class="wi" style="background: var(--sapin); width: 40px; height: 40px"><UiIcon name="phone" :size="18" /></span><div><b style="font: 800 20px Fustat">{{ data.parametres.numero_agence }}</b><p class="muted">Au nom de : {{ data.parametres.nom_agence }}</p></div><button type="button" class="btn sm right" @click="copier"><UiIcon name="copy" :size="14" />Copier</button></div>
            <div class="row"><span class="muted">Avec :</span><button v-for="o in data.parametres.operateurs" :key="o" type="button" class="chip" :class="{ on: f.operateur === o }" @click="f.operateur = o"><UiIcon :name="f.operateur === o ? 'check' : 'phone'" :size="13" />{{ o }}</button></div>
          </div>
          <div class="row"><span class="wi" style="background: var(--sapin); width: 22px; height: 22px; border-radius: 50%">2</span><b style="color: var(--sapin)">Indiquez votre envoi</b></div>
          <div class="grid g2">
            <label class="field"><span>Numéro utilisé</span><span class="inp"><UiIcon name="phone" :size="16" /><input v-model="f.numero_envoi" maxlength="20" required /></span></label>
            <label class="field"><span>Référence reçue par SMS</span><span class="inp"><UiIcon name="file" :size="16" /><input v-model="f.reference" maxlength="50" placeholder="FL261116-84471" required /></span></label>
          </div>
          <button class="btn d block lg" :disabled="busy"><UiIcon name="check" :size="16" />J’ai envoyé l’argent</button>
          <p class="center" style="color: var(--sapin); font-size: 12.5px">Votre paiement passe « En attente » jusqu’à ce que l’agence le confirme.</p>
        </template>
        <div v-else class="card tight" style="background: #fff"><div class="row"><UiBadge :status="courant?.statut" /><b>{{ courant?.statut === 'Payé' ? 'Ce mois est payé.' : 'Votre envoi attend la confirmation de l’agence.' }}</b></div>
          <NuxtLink v-if="courant?.statut === 'Payé'" :to="`/client/recu/${courant.id_paiy}`" class="btn sm"><UiIcon name="printer" :size="14" />Imprimer le reçu</NuxtLink></div>
      </form>

      <div class="col" style="gap: 16px">
        <div class="grid g2">
          <div class="stat"><span class="ic"><UiIcon name="check" :size="18" /></span><div class="big" style="font-size: 22px">{{ fmtMoney(confirmes.reduce((s, l) => s + Number(l.montant), 0)) }}</div><p class="muted">{{ confirmes.length }} mois confirmés</p></div>
          <div class="stat"><span class="ic" style="background: var(--rouge-doux); color: var(--rouge)"><UiIcon name="alert" :size="18" /></span><div class="big" style="font-size: 22px">{{ aRegulariser.length }} mois</div><p class="muted">{{ aRegulariser.map((l) => moisNom(l.mois_concerne)).join(' et ') || 'Tout est à jour' }}</p></div>
        </div>
        <div class="card"><h3>Après l’envoi</h3><UiSteps :steps="etapes" />
          <div class="alert rouge"><UiIcon name="alert" :size="16" />Si l’argent n’arrive pas, le paiement passe « Échoué » : vous pouvez réessayer.</div></div>
      </div>
    </div>

    <div class="card">
      <div class="row"><div><h2>Historique des paiements</h2><p class="muted">Un paiement par mois. Le reçu s’imprime quand l’agence a confirmé.</p></div><span class="chip right"><UiIcon name="calendar" :size="13" />{{ new Date().getFullYear() }}</span></div>
      <div class="tw"><table class="tbl"><thead><tr><th>Mois</th><th>Montant</th><th>Envoyé le</th><th>Confirmé le</th><th>Statut</th><th style="text-align: right">Reçu</th></tr></thead><tbody>
        <tr v-for="l in lignes" :key="l.mois_concerne">
          <td class="strong">{{ moisLabel(l.mois_concerne) }}</td><td>{{ fmtMoney(l.montant) }}</td>
          <td>{{ l.date_envoi ? fmtDateCourte(l.date_envoi) + (l.operateur ? ' · ' + l.operateur : '') : '—' }}</td>
          <td>{{ l.statut === 'Payé' ? fmtDateCourte(l.date_confirmation) : l.statut === 'Échoué' ? 'Argent non reçu' : '—' }}</td>
          <td><UiBadge :status="l.statut" /></td>
          <td style="text-align: right"><NuxtLink v-if="l.statut === 'Payé'" :to="`/client/recu/${l.id_paiy}`" style="color: var(--vert); font-weight: 800"><UiIcon name="printer" :size="14" /> Imprimer le reçu</NuxtLink>
            <button v-else-if="l.statut === 'À payer'" class="btn p sm" @click="choisirMois(l.mois_concerne)">Payer</button><button v-else-if="l.statut === 'Échoué'" class="btn sm" @click="choisirMois(l.mois_concerne)">Réessayer</button></td></tr>
      </tbody></table></div>
    </div>
  </UiState>
</template>
