import { queryOptions } from '@tanstack/react-query'
import { fetchClient } from './fetchClient.js'

// Запити вкладки TanStack Query: ключ і функція запиту кожного виду даних
// разом, в одному місці. Ключі йдуть від загального до конкретного, тож
// інвалідація ['sessions'] позначає застарілими всі дані сеансів.

export function moviesQuery() {
  return queryOptions({
    queryKey: ['movies'],
    queryFn: ({ signal }) => fetchClient.get('/movies', { signal }),
  })
}

export function movieQuery(movieId) {
  return queryOptions({
    queryKey: ['movies', movieId],
    queryFn: ({ signal }) => fetchClient.get(`/movies/${movieId}`, { signal }),
  })
}

export function movieSessionsQuery(movieId) {
  return queryOptions({
    queryKey: ['sessions', { movieId }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?movieId=${movieId}`, { signal }),
  })
}

export function daySessionsQuery(day) {
  return queryOptions({
    queryKey: ['sessions', { day }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?day=${day}`, { signal }),
  })
}

// Карту залу змінюють інші глядачі, тож вона застаріла одразу: сайт
// запитує її щоразу, коли відкривають бронювання.
export function sessionQuery(sessionId) {
  return queryOptions({
    queryKey: ['sessions', sessionId],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions/${sessionId}`, { signal }),
    staleTime: 0,
  })
}

// Функція запиту не використовує пошти (токен додає клієнт), але відповідь
// залежить від того, хто ввійшов, тож пошта — частина ключа: квитки одного
// користувача не потрапляють іншому з кешу.
export function ticketsQuery(email) {
  return queryOptions({
    queryKey: ['tickets', email],
    queryFn: ({ signal }) => fetchClient.get('/tickets', { signal }),
  })
}
