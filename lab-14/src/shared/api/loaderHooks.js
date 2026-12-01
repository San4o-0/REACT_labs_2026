import { useEffect, useRef } from 'react'
import { useFetcher, useLoaderData, useRevalidator } from 'react-router'

// Хуки даних вкладки React Router (§4.9). Дані сторінці вже завантажив
// loader її маршруту (loaders.js), тож хук не надсилає запитів: він читає
// те, що повернув loader, і повертає це в тому самому вигляді, що й хуки
// інших вкладок. Що повертає кожен хук, описано в useApi.js.
//
// Одне поле того, що повернув loader маршруту сторінки: результат settle,
// { data } чи { error }. Поки результату немає (одразу після переходу на
// вкладку React Router loader повернув null, і роутер запускає його знову),
// isPending — true. refetch() просить роутер знову запустити loader-и
// сторінки.
function useLoaderField(name) {
  const loaderData = useLoaderData()
  const revalidator = useRevalidator()
  const result = loaderData?.[name]
  return {
    data: result?.data,
    isPending: !result,
    isError: Boolean(result?.error),
    error: result?.error ?? null,
    refetch: () => {
      revalidator.revalidate()
    },
  }
}

export function useMovies() {
  return useLoaderField('movies')
}

export function useMovie() {
  return useLoaderField('movie')
}

export function useMovieSessions() {
  return useLoaderField('sessions')
}

export function useDaySessions() {
  return useLoaderField('sessions')
}

export function useTickets() {
  return useLoaderField('tickets')
}

export function useBooking() {
  const session = useLoaderField('session')
  const book = useBookingAction()
  return { session, book }
}

// Бронювання через action маршруту, на якому відкрита сторінка. fetcher
// (useFetcher) надсилає обрані місця в action і не переходить на іншу
// сторінку. fetcher.state — 'submitting', поки action працює, 'loading',
// поки роутер після action знову запускає loader-и сторінки, і 'idle',
// коли все завершилося. fetcher.data — те, що повернув action: { data } чи
// { error }, як settle з loaders.js. Коли fetcher повертається в 'idle',
// хук викликає onSuccess чи onError, передані в book.mutate(seats,
// { onSuccess, onError }). Як і колбеки mutate з useMutation (§4.7), вони
// не викликаються, якщо сторінку демонтовано до кінця бронювання,
// наприклад коли під час «Бронюємо…» обрали іншу вкладку: саме бронювання
// при цьому завершується.
function useBookingAction() {
  const fetcher = useFetcher()
  const callbacks = useRef(null)

  function mutate(seats, { onSuccess, onError } = {}) {
    callbacks.current = { onSuccess, onError }
    fetcher.submit({ seats }, { method: 'post', encType: 'application/json' })
  }

  useEffect(() => {
    if (fetcher.state !== 'idle' || callbacks.current === null) return
    const { onSuccess, onError } = callbacks.current
    callbacks.current = null
    const result = fetcher.data
    if (result?.error) onError?.(result.error)
    else if (result) onSuccess?.(result.data)
  }, [fetcher.state, fetcher.data])

  // Помилка попереднього бронювання зникає, щойно надіслано наступне.
  const error = fetcher.state === 'idle' ? (fetcher.data?.error ?? null) : null
  return {
    mutate,
    isPending: fetcher.state !== 'idle',
    isError: error !== null,
    error,
  }
}
