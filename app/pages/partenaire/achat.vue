<script setup>
definePageMeta({ layout: 'dashboard' })
const api = useApi()
const route = useRoute()
const toast = useToast()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(async () => ({ stock: await api('/stock'), parametres: await api('/parametres'), me: await api('/me') }))
const f = reactive({ type_dechet: '', quantite_achetee: 500, operateur: 'Flooz', numero_envoi: '', reference: '' })
watch(data, (d) => {
  if (!d) return
  f.type_dechet ||= (d.stock.categories.find((c) => c.type === route.query.type) || d.stock.categories.find((c) => c.quantite > 0) || d.stock.categories[0])?.type
  f.numero_envoi ||= d.me.utilisateur.tel
})
const cat = computed(() => data.value?.stock.categories.find((c) => c.type === f.type_dechet))
const dispo = computed(() => cat.value?.quantite || 0)
const montant = computed(() => Math.round(Number(f.quantite_achetee || 0) * (cat.value?.prix || 0)))
const depasse = computed(() => Number(f.quantite_achetee) > dispo.value)
const pas = (n) => { f.quantite_achetee = Math.max(1, Number(f.quantite_achetee || 0) + n) }
const copier = async () => { try { await navigator.clipboard.writeText(data.value.parametres.numero_agence); toast.ok('Numéro copié.') } catch { toast.err('Copie impossible.') } }
const envoyer = async () => {
  const ok = await run(() => api('/transactions', { method: 'POST', body: { ...f } }), 'Demande envoyée : le service de tri va la valider.')
  if (ok) await navigateTo('/partenaire/transactions')
}
</script>

<template>
  <PageHead eyebrow="Achats" title="Faire une demande d’achat" />

  <UiState :loading="loading" :error="error" @retry="reload">
    <form class="grid g-main" style="grid-template-columns: minmax(0, 1.5fr) minmax(280px, .9fr)" @submit.prevent="envoyer">
      <div class="card">
        <span class="lbl">Type de déchet</span>
        <div class="grid g4"><button v-for="c in data.stock.categories" :key="c.type" type="button" class="opt" :class="{ on: f.type_dechet === c.type, off: !c.quantite }" style="flex-direction: column; align-items: flex-start; position: relative" :disabled="!c.quantite" @click="f.type_dechet = c.type">
          <UiWaste :type="c.type" :label="false" :size="34" /><b>{{ c.type }}</b><span class="muted">{{ fmtNum(c.quantite, 0) }} kg disponibles</span><span class="muted">{{ fmtMoney(c.prix) }} le kilo</span><span class="radio" style="position: absolute; right: 10px; top: 10px"><UiIcon v-if="f.type_dechet === c.type" name="check" :size="12" /></span></button></div>
        <span class="lbl">Quantité</span>
        <div class="big-input"><button type="button" class="iconbtn" style="width: 46px; height: 56px" @click="pas(-50)"><UiIcon name="minus" :size="16" /></button><input v-model.number="f.quantite_achetee" type="number" min="1" step="1" required /><span class="muted">kg</span><button type="button" class="iconbtn" style="width: 46px; height: 56px" @click="pas(50)"><UiIcon name="plus" :size="16" /></button></div>
        <div class="row wrap"><button v-for="q in [100, 250, 500]" :key="q" type="button" class="chip" :class="{ on: Number(f.quantite_achetee) === q }" @click="f.quantite_achetee = q">{{ q }} kg</button><button type="button" class="chip" :class="{ on: Number(f.quantite_achetee) === dispo }" @click="f.quantite_achetee = dispo">Tout : {{ fmtNum(dispo, 0) }} kg</button></div>
        <p class="hint">Au plus {{ fmtNum(dispo, 0) }} kg : vous ne pouvez pas acheter plus que le stock (RG-16).</p>
        <div class="grid g2">
          <label class="field"><span>Prix fixé par l’agence</span><span class="inp"><UiIcon name="wallet" :size="16" /><input :value="`${fmtMoney(cat?.prix)} le kilo`" disabled /></span></label>
          <label class="field"><span>Montant total</span><span class="inp"><UiIcon name="receipt" :size="16" /><input :value="fmtMoney(montant)" disabled /></span></label>
        </div>
        <div class="card jaune">
          <span class="eyebrow" style="color: var(--sapin)">Paiement par Mobile Money</span>
          <div class="row"><button v-for="o in data.parametres.operateurs" :key="o" type="button" class="chip" :class="{ on: f.operateur === o }" @click="f.operateur = o"><UiIcon :name="f.operateur === o ? 'check' : 'phone'" :size="13" />{{ o }}</button></div>
          <div class="card tight" style="background: #fff"><div class="row"><span class="wi" style="background: var(--sapin); width: 38px; height: 38px"><UiIcon name="phone" :size="17" /></span><div><b style="font: 800 18px Fustat">{{ data.parametres.numero_agence }}</b><p class="muted">Envoyez {{ fmtMoney(montant) }} au nom de {{ data.parametres.nom_agence }}</p></div><button type="button" class="btn sm right" @click="copier"><UiIcon name="copy" :size="14" />Copier</button></div></div>
          <div class="grid g2">
            <label class="field"><span>Numéro utilisé</span><span class="inp"><UiIcon name="phone" :size="16" /><input v-model="f.numero_envoi" maxlength="20" required /></span></label>
            <label class="field"><span>Référence reçue par SMS</span><span class="inp"><UiIcon name="file" :size="16" /><input v-model="f.reference" maxlength="50" placeholder="FL261116-90215" required /></span></label>
          </div>
        </div>
        <button class="btn p block lg" :disabled="busy || depasse || !f.type_dechet"><UiIcon name="cart" :size="16" />Envoyer la demande et le paiement</button>
      </div>

      <div class="col" style="gap: 16px">
        <div class="card sapin">
          <span class="eyebrow" style="color: #b9cdbd">Récapitulatif</span>
          <div class="row"><UiWaste v-if="f.type_dechet" :type="f.type_dechet" /><span class="chip">{{ fmtNum(f.quantite_achetee, 0) }} kg</span></div>
          <div class="row" style="color: #c9dccd"><span>{{ fmtNum(f.quantite_achetee, 0) }} kg × {{ fmtNum(cat?.prix, 0) }} FCFA</span><b class="right" style="color: #fff">{{ fmtMoney(montant) }}</b></div>
          <div style="font: 800 40px Fustat; color: var(--jaune)">{{ fmtMoney(montant) }}</div><p class="small" style="color: #b9cdbd">À envoyer par Mobile Money (RG-15)</p>
          <div class="suivi" style="background: rgba(255,255,255,.08); color: #fff"><span class="eyebrow" style="color: #b9cdbd">Stock de {{ f.type_dechet?.toLowerCase() }}</span><div class="progress" style="margin: 8px 0"><i :style="{ width: Math.min(100, (Number(f.quantite_achetee) / Math.max(1, dispo)) * 100) + '%', background: 'var(--jaune)' }" /></div><span style="color: #c9dccd">Après votre achat : {{ fmtNum(Math.max(0, dispo - Number(f.quantite_achetee || 0)), 0) }} kg</span></div>
        </div>
        <div v-if="depasse" class="alert rouge"><UiIcon name="alert" :size="16" /><span>Si vous demandez {{ fmtNum(f.quantite_achetee, 0) }} kg, la demande sera refusée : « Il ne reste que {{ fmtNum(dispo, 0) }} kg de {{ f.type_dechet?.toLowerCase() }} ».</span></div>
      </div>
    </form>
  </UiState>
</template>
