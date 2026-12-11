export function getStoredUser() {
  try {
    const raw = localStorage.getItem('nb_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setSession({ token, user }) {
  if (token) localStorage.setItem('nb_token', token)
  if (user) localStorage.setItem('nb_user', JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem('nb_token')
  localStorage.removeItem('nb_user')
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem('nb_token'))
}
