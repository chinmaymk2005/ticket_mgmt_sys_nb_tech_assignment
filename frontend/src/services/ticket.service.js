import api from './api'

export const ticketService = {
  list: async (params) => {
    const r = await api.get('/tickets', { params })
    return r.data
  },
  getById: async (id) => {
    const r = await api.get(`/tickets/${id}`)
    return r.data
  },
  create: async (payload) => {
    const r = await api.post('/tickets', payload)
    return r.data
  },
  update: async (id, payload) => {
    const r = await api.patch(`/tickets/${id}`, payload)
    return r.data
  },
  remove: async (id) => {
    const r = await api.delete(`/tickets/${id}`)
    return r.data
  },
}
