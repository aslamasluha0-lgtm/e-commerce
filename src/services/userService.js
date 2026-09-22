import axiosInstance from './api/axiosInstance'
import { API_ENDPOINTS } from './api/apiConstants'

export const userService = {
  getById: async (id) => {
    const { data } = await axiosInstance.get(`${API_ENDPOINTS.USERS}/${id}`)
    return data
  },

  update: async (id, userData) => {
    const { data } = await axiosInstance.patch(`${API_ENDPOINTS.USERS}/${id}`, userData)
    return data
  },

  // Fetch users. When `params` includes pagination, json-server returns
  // the total count in the x-total-count header.
  getAll: async (params) => {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS, { params })
    const items = response.data
    const totalCount = Number(response.headers['x-total-count'] || items.length)
    return { items, totalCount }
  },
}