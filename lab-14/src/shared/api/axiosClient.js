import axios from 'axios'
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

// API-клієнт на Axios (§4.5): ті самі методи get і post і той самий
// контракт, що описаний у fetchClient.js, і ті самі тести,
// tests/client.test.js.

// Екземпляр з власними налаштуваннями: шлях /movies він надсилає на
// /api/movies.
const instance = axios.create({ baseURL: '/api' })

// Перехоплювач запиту: токен користувача, який увійшов, — у заголовок.
instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Перехоплювач відповіді: методи клієнта повертають дані, а помилки стають
// HttpError, як у fetchClient. Статус поза 2xx Axios відхиляє сам.
instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) throw error
    if (error.response) {
      const { status, data } = error.response
      const body = data && typeof data === 'object' ? data : null
      throw new HttpError(status, body?.message ?? `Помилка ${status}`, body)
    }
    throw new HttpError(0, 'Сервер недоступний')
  },
)

export const axiosClient = {
  get(path, { signal } = {}) {
    return instance.get(path, { signal })
  },
  post(path, body, { signal } = {}) {
    return instance.post(path, body, { signal })
  },
}
