import { createContext, use } from 'react'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/**
 * Контекст черги замовлень і хуки, які його читають.
 *
 * Чергу зберігає сховище Zustand, яке створює QueueProvider. Через контекст
 * передається саме сховище, а не стан: компонент підписується на потрібну
 * йому частину сховища через селектор і рендериться знову, лише коли ця
 * частина змінилася.
 *
 * Хуки повертають те саме, що й до Zustand, тож компоненти про сховище не
 * знають. Якщо компонент рендериться не всередині <QueueProvider>, хук
 * кидає помилку, у тексті якої названо QueueProvider.
 *
 * Вимоги — у тестах tests/queueContext.test.jsx і
 * tests/QueueProvider.test.jsx.
 */
export const QueueStoreContext = createContext(null)

function useQueueStore(hookName) {
  const store = use(QueueStoreContext)
  if (store === null) {
    throw new Error(`${hookName} must be used within a QueueProvider`)
  }
  return store
}

function selectQueue(state) {
  return {
    queue: state.history.present,
    canUndo: state.history.past.length > 0,
    canRedo: state.history.future.length > 0,
  }
}

function selectDispatch(state) {
  return state.dispatch
}

/** { queue, canUndo, canRedo } з найближчого QueueProvider. */
export function useQueue() {
  const store = useQueueStore('useQueue')
  // selectQueue щоразу повертає новий об'єкт; useShallow порівнює його поля,
  // тож компонент рендериться, лише коли змінилося одне з них.
  return useStore(store, useShallow(selectQueue))
}

/** dispatch ред'юсера черги з найближчого QueueProvider. */
export function useQueueDispatch() {
  const store = useQueueStore('useQueueDispatch')
  return useStore(store, selectDispatch)
}
