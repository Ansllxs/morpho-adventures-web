import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const positions = new Map<string, number>()
let activeKey = ''

function remember() {
  if (activeKey) positions.set(activeKey, window.scrollY)
}

const historyWithPatch = history as History & { __morphoScroll?: boolean }

if (!historyWithPatch.__morphoScroll) {
  historyWithPatch.__morphoScroll = true
  history.scrollRestoration = 'manual'
  const push = history.pushState.bind(history)
  const replace = history.replaceState.bind(history)
  history.pushState = (...args: Parameters<History['pushState']>) => {
    remember()
    push(...args)
  }
  history.replaceState = (...args: Parameters<History['replaceState']>) => {
    remember()
    replace(...args)
  }
  window.addEventListener('popstate', remember, true)
}

export function ScrollManager() {
  const location = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' })
        activeKey = location.key
        return
      }
    }

    const top = navigationType === 'POP' ? (positions.get(location.key) ?? 0) : 0
    window.scrollTo({ top, left: 0, behavior: 'auto' })
    activeKey = location.key
  }, [location, navigationType])

  return null
}
