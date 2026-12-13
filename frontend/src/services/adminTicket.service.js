import api from './api'

export const adminTicketService = {
  list: async (params) => {
    const r = await api.get('/admin/tickets', { params })
    return r.data
  },
  getById: async (id) => {
    const r = await api.get(`/admin/tickets/${id}`)
    return r.data
  },
  updateStatus: async (id, status) => {
    const r = await api.patch(`/admin/tickets/${id}/status`, { status })
    return r.data
  },
}
