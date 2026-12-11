import api from './api'

export const authService = {
  login: async (credentials) => {
    const r = await api.post('/auth/login', credentials)
    return r.data
  },

  register: async (payload) => {
    const r = await api.post('/auth/register', payload)
    return r.data
  },

  getMe: async () => {
    const r = await api.get('/auth/me')
    return r.data
  },

  logout: async () => {
    const r = await api.post('/auth/logout')
    return r.data
  },
}