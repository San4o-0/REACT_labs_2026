import { useState } from 'react'
import { createStore } from 'zustand'
import { loadOrders } from '../data/orders.js'
import { QueueStoreContext } from './queueContext.js'
import { createInitialState, queueReducer } from './queueReducer.js'
import { createHistory, withUndo } from './withUndo.js'

// Створюється один раз, під час імпорту: сховище завжди обчислює нову
// історію тим самим ред'юсером.
const undoableQueue = withUndo(queueReducer)

// Сховище черги: історія і dispatch, який обчислює нову історію ред'юсером.
function createQueueStore() {
  return createStore((set) => ({
    history: createHistory(createInitialState(loadOrders())),
    dispatch: (action) =>
      set((state) => ({ history: undoableQueue(state.history, action) })),
  }))
}

/**
 * Провайдер черги: створює одне сховище Zustand на весь час, поки провайдер
 * на сторінці, і передає його через QueueStoreContext компонентам,
 * отриманим як children. Сховище одне на провайдер, а не на модуль: кожна
 * сторінка й кожен тест починає з власної черги.
 *
 * Вимоги — у тестах tests/QueueProvider.test.jsx.
 */
export default function QueueProvider({ children }) {
  const [store] = useState(createQueueStore)
  return <QueueStoreContext value={store}>{children}</QueueStoreContext>
}
