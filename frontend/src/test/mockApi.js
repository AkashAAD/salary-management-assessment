import { AxiosError } from 'axios'
import { http } from '@/api/client'

export const reply = (status, body) => ({ status, body })

const originalAdapter = http.defaults.adapter

export function restoreApi() {
  http.defaults.adapter = originalAdapter
}

function toRequest({ url, method, params, data }) {
  const defined = Object.entries(params ?? {}).filter(([, value]) => value !== undefined)

  return {
    method: method.toUpperCase(),
    path: url,
    query: Object.fromEntries(defined.map(([key, value]) => [key, String(value)])),
    body: data && JSON.parse(data),
  }
}

/**
 * Replaces the network layer of the axios client with a route table such as
 * { 'GET /countries': { data: [] } }. A route can be a body, a `reply(status, body)`,
 * or a function of the request. Returns the list of requests made, for assertions.
 */
export function mockApi(routes) {
  const requests = []

  http.defaults.adapter = async (config) => {
    const request = toRequest(config)
    requests.push(request)

    const route = routes[`${request.method} ${request.path}`]
    if (route === undefined) throw new Error(`Unmocked request: ${request.method} ${request.path}`)

    const result = typeof route === 'function' ? route(request) : route
    const { status, body } = result.status ? result : reply(200, result)
    const response = { status, data: body, headers: {}, config }

    if (status >= 400) {
      throw new AxiosError('Request failed', AxiosError.ERR_BAD_RESPONSE, config, null, response)
    }

    return response
  }

  return requests
}
