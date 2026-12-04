import { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { mockApi, reply } from '@/test/mockApi'
import { http, request } from './client'

describe('request', () => {
  it('sends only the parameters that have a value', async () => {
    const requests = mockApi({ 'GET /employees': { data: [] } })

    await request('/employees', { params: { q: 'a b', status: '', country_id: undefined } })

    expect(requests[0].query).toEqual({ q: 'a b' })
  })

  it('returns null for an empty response', async () => {
    mockApi({ 'DELETE /employees/1': reply(204) })

    await expect(request('/employees/1', { method: 'DELETE' })).resolves.toBeNull()
  })

  it('raises the API message, status and field errors', async () => {
    mockApi({ 'POST /employees': reply(422, { errors: { email: ['is invalid'] } }) })

    await expect(request('/employees', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 422,
      message: 'Request failed (HTTP 422)',
      fieldErrors: { email: ['is invalid'] },
    })
  })

  it('copes with a non-JSON error page', async () => {
    mockApi({ 'GET /employees': reply(502, '<html>') })

    await expect(request('/employees')).rejects.toThrow('Request failed (HTTP 502)')
  })

  it('explains when the server cannot be reached', async () => {
    http.defaults.adapter = async () => {
      throw new AxiosError('Network Error', AxiosError.ERR_NETWORK)
    }

    await expect(request('/employees')).rejects.toThrow('Cannot reach the server')
  })
})
