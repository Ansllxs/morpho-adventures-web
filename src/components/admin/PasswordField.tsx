import { useState } from 'react'
import { cn } from '@/utils/cn'

type PasswordFieldProps = {
  id: string
  label: string
  autoComplete: 'current-password' | 'new-password'
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

export function PasswordField({
  id,
  label,
  autoComplete,
  value,
  onChange,
  disabled = false,
  className,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const toggleId = `${id}-visibility`

  return (
    <div className={cn('block', className)}>
      <label className="block text-sm" htmlFor={id}>
        {label}
      </label>
      <div className="mt-2 flex border border-forest/15 bg-ivory">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-3"
        />
        <button
          id={toggleId}
          type="button"
          disabled={disabled}
          aria-pressed={visible}
          aria-controls={id}
          className="px-3 text-xs text-forest disabled:opacity-60"
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
    </div>
  )
}
