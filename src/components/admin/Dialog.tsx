import { useEffect, type ReactNode } from 'react'

type DialogProps = {
  title: string
  children: ReactNode
  onClose: () => void
}

export function Dialog({ title, children, onClose }: DialogProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-charcoal/45 px-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-md border border-forest/10 bg-ivory p-6"
      >
        <h2 id="dialog-title" className="text-3xl">
          {title}
        </h2>
        <div className="mt-4 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  )
}
