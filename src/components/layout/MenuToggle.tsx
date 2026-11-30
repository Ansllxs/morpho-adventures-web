import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

type MenuToggleProps = {
  isOpen: boolean
  controls: string
  openLabel: string
  closeLabel: string
  onToggle: () => void
}

export function MenuToggle({ isOpen, controls, openLabel, closeLabel, onToggle }: MenuToggleProps) {
  return (
    <Button
      variant="secondary"
      className="px-3 py-2 md:hidden"
      aria-expanded={isOpen}
      aria-controls={controls}
      onClick={onToggle}
    >
      {isOpen ? (
        <X aria-hidden="true" size={18} strokeWidth={1.5} />
      ) : (
        <Menu aria-hidden="true" size={18} strokeWidth={1.5} />
      )}
      <span className="sr-only">{isOpen ? closeLabel : openLabel}</span>
    </Button>
  )
}
