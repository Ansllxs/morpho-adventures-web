import { useEffect, useState } from 'react'

export function useMenuState() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  function toggle() {
    setIsOpen((open) => !open)
  }

  function close() {
    setIsOpen(false)
  }

  return { isOpen, toggle, close }
}
