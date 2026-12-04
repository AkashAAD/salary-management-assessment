import { request } from './client'

export const listEmployees = (params, signal) => request('/employees', { params, signal })

export const getEmployee = async (id, signal) =>
  (await request(`/employees/${id}`, { signal })).data

export const createEmployee = async (employee) =>
  (await request('/employees', { method: 'POST', body: { employee } })).data

export const updateEmployee = async (id, employee) =>
  (await request(`/employees/${id}`, { method: 'PATCH', body: { employee } })).data

export const deleteEmployee = (id) => request(`/employees/${id}`, { method: 'DELETE' })
