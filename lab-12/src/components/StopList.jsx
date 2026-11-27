import { useStopList } from '../model/stopListContext.js'
import StopListPanel from './StopListPanel.jsx'

/**
 * Контейнер панелі «Стоп-лист»: бере стоп-лист з контексту й передає його
 * презентаційному компоненту StopListPanel через пропси.
 */
export default function StopList() {
  const { stopped, toggle } = useStopList()
  return <StopListPanel stopped={stopped} onToggle={toggle} />
}
