const API_PREFIX = import.meta.env.DEV ? '' : '/api'
const inFlightRequests = new Map<string, Promise<unknown>>()
let readRevision = 0
const allowedApiPath = /^\/(?:nb|mentorship|open-lessons|auth|academic-positions|academic-structure|attendance|users|groups|subjects|lessons|buildings|rooms|teacher-availability|telegram|articles|department-head|research|workspace)(?:\/|$)/

export const API_ERROR_EVENT = 'oxu:api-error'

export interface ApiErrorNotification {
  status: number
  message: string
  route?: '/401' | '/403' | '/500'
}

function notifyApiError(status: number, message: string, route?: ApiErrorNotification['route']) {
  window.dispatchEvent(new CustomEvent<ApiErrorNotification>(API_ERROR_EVENT, {
    detail: { status, message, route },
  }))
}

function getErrorMessage(status: number, message?: string, auth = true) {
  if (status === 401) {
    return auth
      ? 'Kirish muddati tugagan. Hisobingizga qayta kiring.'
      : 'Email yoki parol noto‘g‘ri. Ma’lumotlarni tekshirib, qayta urinib ko‘ring.'
  }
  if (status === 403) return message || 'Bu amalni bajarish uchun ruxsatingiz yetarli emas.'
  if (status === 404) return message || 'Kerakli ma’lumot topilmadi.'
  if (status === 429) return 'Juda ko‘p urinish bo‘ldi. Biroz kutib, qayta urinib ko‘ring.'
  if (status === 503 && message) return message
  if (status >= 500) return 'Kutilmagan muammo yuz berdi. Qayta urinib ko‘ring.'
  if (status === 400 && !message) return 'Kiritilgan ma’lumotlarni tekshirib, qayta urinib ko‘ring.'
  return message || 'So‘rovni bajarib bo‘lmadi. Qayta urinib ko‘ring.'
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function api<T = void>(
  path: string,
  options: RequestInit & { auth?: boolean; dedupe?: boolean; silent?: boolean; localForbidden?: boolean } = {},
): Promise<T> {
  const { auth = true, dedupe = true, silent = false, localForbidden = false, headers, ...requestOptions } = options
  const apiBase = new URL(window.location.origin)
  let url: URL
  try {
    if (!path.startsWith('/') || path.startsWith('//')) {
      throw new Error('API path must be absolute and same-origin.')
    }
    url = new URL(`${API_PREFIX}${path}`, apiBase)
  } catch {
    throw new ApiError('Noto‘g‘ri API manzili.', 400)
  }
  if (url.origin !== apiBase.origin || !allowedApiPath.test(url.pathname.slice(API_PREFIX.length))) {
    throw new ApiError('Bu API manziliga so‘rov yuborishga ruxsat yo‘q.', 400)
  }

  const method = (requestOptions.method || 'GET').toUpperCase()
  const requestHeaders = new Headers()
  if (requestOptions.body) requestHeaders.set('Content-Type', 'application/json')
  new Headers(headers).forEach((value, name) => requestHeaders.set(name, value))
  const canShareRequest = dedupe
    && !requestOptions.signal
    && (method === 'GET' || ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method))
    && (requestOptions.body === undefined || requestOptions.body === null || typeof requestOptions.body === 'string')
  const requestKey = canShareRequest
    ? JSON.stringify([
      url.href,
      method,
      auth,
      silent,
      method === 'GET' ? readRevision : null,
      localForbidden,
      Array.from(requestHeaders.entries()).sort(([left], [right]) => left.localeCompare(right)),
      requestOptions.body ?? null,
    ])
    : null

  if (requestKey) {
    const existingRequest = inFlightRequests.get(requestKey)
    if (existingRequest) return existingRequest as Promise<T>
  }

  if (method !== 'GET') readRevision++
  const send = () => sendRequest<T>(url.href, method, requestHeaders, requestOptions, auth, silent, localForbidden)
  // Let an effect that was immediately cleaned up cancel before opening a connection.
  const pending = requestOptions.signal ? Promise.resolve().then(() => {
    requestOptions.signal?.throwIfAborted()
    return send()
  }) : send()
  const request = method === 'GET' ? pending : pending.finally(() => { readRevision++ })
  if (!requestKey) return request

  const sharedRequest = request.finally(() => {
    if (inFlightRequests.get(requestKey) === sharedRequest) {
      inFlightRequests.delete(requestKey)
    }
  })
  inFlightRequests.set(requestKey, sharedRequest)
  return sharedRequest
}

async function sendRequest<T>(
  url: string,
  method: string,
  headers: Headers,
  requestOptions: RequestInit,
  auth: boolean,
  silent: boolean,
  localForbidden: boolean,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      ...requestOptions,
      credentials: 'include',
      method,
      headers,
    })
  } catch {
    const message = 'Ulanishda vaqtinchalik muammo yuz berdi. Internet aloqasini tekshirib, qayta urinib ko‘ring.'
    if (!requestOptions.signal?.aborted) notifyApiError(503, message, '/500')
    throw new ApiError(message, 0)
  }

  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => {
    if (requestOptions.signal?.aborted) {
      throw new ApiError('Ulanishda vaqtinchalik muammo yuz berdi. Internet aloqasini tekshirib, qayta urinib ko‘ring.', 0)
    }
    return null
  }) as { message?: string } | null
  if (!response.ok) {
    if (response.status === 401 && auth) {
      localStorage.removeItem('oxu-token')
      sessionStorage.removeItem('oxu-token')
    }
    const message = getErrorMessage(response.status, data?.message, auth)
    const route = response.status === 401 && auth
      ? '/401'
      : response.status === 403
        ? '/403'
        : response.status >= 500 && response.status !== 503
          ? '/500'
          : undefined
    if (!silent && !(localForbidden && response.status === 403)) notifyApiError(response.status, message, route)
    throw new ApiError(message, response.status)
  }
  return data as T
}

export async function apiDownload(path: string): Promise<Blob> {
  if (!/^\/nb\/resources\/[a-f0-9]{24}\/file$/.test(path) && !/^\/open-lessons\/[a-f0-9]{24}\/file$/.test(path) && !path.startsWith('/lessons/my-workload/export?') && !/^\/articles\/[a-f0-9]{24}\/file$/.test(path) && !/^\/research\/documents\/[a-f0-9]{24}\/file$/.test(path)) throw new ApiError('Noto‘g‘ri yuklab olish manzili.', 400)
  const base = new URL(window.location.origin)
  const url = new URL(`${API_PREFIX}${path}`, base)
  if (url.origin !== base.origin) throw new ApiError('Noto‘g‘ri yuklab olish manzili.', 400)
  const response = await fetch(url, { credentials: 'include' })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null
    throw new ApiError(getErrorMessage(response.status, body?.message), response.status)
  }
  return response.blob()
}
