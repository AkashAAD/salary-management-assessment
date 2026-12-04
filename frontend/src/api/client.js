import axios from 'axios'

export const http = axios.create({ baseURL: '/api/v1' })

export class ApiError extends Error {
  constructor(message, { status, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

// Blank filters mean "not filtered", so they are left out of the query string.
const withoutBlanks = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))

function toApiError({ response }) {
  if (!response) return new ApiError('Cannot reach the server')

  // A proxy or server crash can answer with a non-JSON body, so both fields are optional.
  const { status, data } = response

  return new ApiError(data?.error ?? `Request failed (HTTP ${status})`, {
    status,
    fieldErrors: data?.errors,
  })
}

export async function request(path, { method = 'GET', params, body, signal } = {}) {
  try {
    const response = await http.request({
      url: path,
      method,
      params: withoutBlanks(params),
      data: body,
      signal,
    })

    return response.status === 204 ? null : response.data
  } catch (error) {
    throw toApiError(error)
  }
}
