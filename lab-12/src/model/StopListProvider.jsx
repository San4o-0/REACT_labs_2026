import { useState } from 'react'
import { StopListContext } from './stopListContext.js'

/**
 * Провайдер стоп-листа: компонент, який зберігає стоп-лист у стані й
 * передає { stopped, toggle } через StopListContext компонентам, отриманим
 * як children. На початку стоп-лист порожній. Це окремі від черги дані:
 * вони не входять в історію черги, а їхня зміна не рендерить компоненти,
 * яким потрібна лише черга.
 *
 * Вимоги — у тестах tests/StopList.test.jsx.
 */
export default function StopListProvider({ children }) {
  const [stopped, setStopped] = useState([])

  function toggle(name) {
    setStopped((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    )
  }

  return (
    <StopListContext value={{ stopped, toggle }}>{children}</StopListContext>
  )
}
