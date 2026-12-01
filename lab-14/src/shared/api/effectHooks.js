import { useEffect, useState } from 'react'
import { useClient } from './client.js'

// Хуки даних вкладок fetch і Axios: запит в ефекті, стан — у компоненті. Що
// повертає кожен хук, описано в useApi.js. Запити надсилає клієнт вкладки
// (useClient() з client.js): fetchClient у вкладці fetch, axiosClient у
// вкладці Axios.
function useRequest(path) {
  const client = useClient()
  const [result, setResult] = useState(null)
  // Номер спроби: refetch() збільшує його, і ефект запитує дані знову.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    client.get(path, { signal }).then(
      (data) => {
        if (!signal.aborted) setResult({ path, data, error: null })
      },
      (error) => {
        if (!signal.aborted) setResult({ path, data: undefined, error })
      },
    )
    // Відповідь, яка вже не потрібна, скасовано: адреса змінилася чи
    // сторінку демонтовано.
    return () => controller.abort()
  }, [client, path, attempt])

  // Результат зберігається разом з адресою: поки вона не збігається з
  // поточною, даних для поточної адреси ще немає.
  const current = result?.path === path ? result : null
  return {
    data: current?.data,
    isPending: current === null,
    isError: Boolean(current?.error),
    error: current?.error ?? null,
    refetch: () => setAttempt((n) => n + 1),
  }
}

export function useMovies() {
  return useRequest('/movies')
}

export function useMovie(movieId) {
  return useRequest(`/movies/${movieId}`)
}

export function useMovieSessions(movieId) {
  return useRequest(`/sessions?movieId=${movieId}`)
}

export function useDaySessions(day) {
  return useRequest(`/sessions?day=${day}`)
}

export function useTickets() {
  return useRequest('/tickets')
}

// Бронювання: isPending і помилку хук тримає у власному стані. Після
// відповіді mutate викликає onSuccess чи onError, які передала сторінка.
export function useBooking(sessionId) {
  const client = useClient()
  const session = useRequest(`/sessions/${sessionId}`)
  const [status, setStatus] = useState({ isPending: false, error: null })

  function mutate(seats, { onSuccess, onError } = {}) {
    setStatus({ isPending: true, error: null })
    client.post('/bookings', { sessionId, seats }).then(
      (data) => {
        setStatus({ isPending: false, error: null })
        onSuccess?.(data)
      },
      (error) => {
        setStatus({ isPending: false, error })
        // 409: місце тим часом зайняв інший глядач, і карта залу застаріла.
        if (error.status === 409) session.refetch()
        onError?.(error)
      },
    )
  }

  return {
    session,
    book: {
      mutate,
      isPending: status.isPending,
      isError: status.error !== null,
      error: status.error,
    },
  }
}
