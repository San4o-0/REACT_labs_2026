import { useReducer } from 'react'
import { loadOrders } from '../data/orders.js'
import { QueueContext, QueueDispatchContext } from './queueContext.js'
import { createInitialState, queueReducer } from './queueReducer.js'
import { createHistory, withUndo } from './withUndo.js'

// Створюється один раз, під час імпорту: у кожному рендері провайдер
// отримує той самий ред'юсер.
const undoableQueue = withUndo(queueReducer)

/**
 * Провайдер черги: компонент, який зберігає стан черги в useReducer з
 * withUndo(queueReducer) і передає його через QueueContext і
 * QueueDispatchContext компонентам, отриманим як children.
 *
 * Вимоги — у тестах tests/QueueProvider.test.jsx.
 */
export default function QueueProvider({ children }) {
  const [history, dispatch] = useReducer(undoableQueue, null, () =>
    createHistory(createInitialState(loadOrders())),
  )
  const value = {
    queue: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  }

  return (
    <QueueContext value={value}>
      <QueueDispatchContext value={dispatch}>{children}</QueueDispatchContext>
    </QueueContext>
  )
}
