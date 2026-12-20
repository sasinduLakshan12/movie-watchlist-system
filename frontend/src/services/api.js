import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error) {
    return error.response.data.error
  }
  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Cannot connect to the backend server. Make sure the Express API is running on port 5000.'
  }
  return error?.message || fallback
}

export const movieApi = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'ALL')
    )
    const { data } = await api.get('/movies', { params: cleanParams })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/movies/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/movies', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/movies/${id}`, payload)
    return data
  },

  async remove(id) {
    const { data } = await api.delete(`/movies/${id}`)
    return data
  },

  async getStatistics() {
    const { data } = await api.get('/statistics')
    return data
  },
}

export default api
