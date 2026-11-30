/**
 * Jeton Sanctum partagé par toute l'application.
 * Il est gardé dans un état Nuxt (lu immédiatement par tous les appels) ET dans un cookie
 * (pour survivre au rechargement de la page). Sans état partagé, l'appel /me qui suit la connexion
 * partait sans jeton : c'était la cause du message « Unauthenticated. ».
 */
export const useToken = () => {
  const cookie = useCookie('token', { maxAge: 60 * 60 * 24 * 7, sameSite: 'lax' })
  const state = useState('token', () => cookie.value || null)

  return computed({
    get: () => state.value,
    set: (v) => {
      state.value = v || null
      cookie.value = v || null
    },
  })
}
