/** Appel de l'API Laravel avec le jeton Sanctum. Lève une Error avec un message lisible. */
export const useApi = () => {
  const { public: cfg } = useRuntimeConfig()
  const token = useToken()

  return async (url, options = {}) => {
    try {
      return await $fetch(url, {
        baseURL: cfg.apiBase,
        ...options,
        headers: {
          Accept: 'application/json',
          ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
          ...options.headers,
        },
      })
    } catch (e) {
      // Jeton refusé (expiré, supprimé, compte désactivé) : on déconnecte proprement
      if (e?.response?.status === 401 && token.value) {
        token.value = null
        useState('user').value = null
        useState('role').value = null
        useState('profilId').value = null
        await navigateTo('/connexion')
      }
      const premiereErreur = e?.data?.errors ? Object.values(e.data.errors).flat()[0] : null
      throw new Error(premiereErreur || e?.data?.message || 'Impossible de joindre le serveur. Vérifiez que le backend Laravel est lancé.')
    }
  }
}
