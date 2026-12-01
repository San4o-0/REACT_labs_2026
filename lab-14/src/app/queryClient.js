import { QueryClient } from '@tanstack/react-query'
import { HttpError } from '../shared/api/HttpError.js'

// Скільки разів повторювати невдалий запит, після якого наступна спроба може
// вдатися: усього сайт надсилає такий запит 1 + MAX_RETRIES разів.
const MAX_RETRIES = 2

// failureCount — скільки повторних спроб уже було (0 після першої невдачі).
// Повторюємо лише недоступний сервер (статус 0) і помилки сервера (500+):
// 404 означає, що даних немає, і повтор нічого не змінить.
function retry(failureCount, error) {
  const retryable =
    error instanceof HttpError && (error.status === 0 || error.status >= 500)
  return retryable && failureCount < MAX_RETRIES
}

// Клієнт TanStack Query: у ньому зберігається кеш даних з сервера (§4.6).
// createQueryClient() викликають App.jsx і тести, тож кожен тест отримує
// новий клієнт із цими налаштуваннями.
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Фільми, сеанси й квитки змінюються рідко: хвилину дані свіжі.
        staleTime: 60_000,
        retry,
      },
    },
  })
}
