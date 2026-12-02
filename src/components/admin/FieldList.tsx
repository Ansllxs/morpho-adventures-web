import { splitListText } from '@/features/admin/listText'

type FieldListProps = {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  addLabel: string
  placeholder: string
}

export function FieldList({ label, values, onChange, addLabel, placeholder }: FieldListProps) {
  function update(index: number, value: string) {
    onChange(values.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  function replaceWithItems(index: number, items: string[]) {
    onChange([...values.slice(0, index), ...items, ...values.slice(index + 1)])
  }

  return (
    <fieldset>
      <legend className="text-sm">{label}</legend>
      <ul className="mt-2 flex flex-col gap-2">
        {values.map((value, index) => (
          <li key={`${label}-${index}`} className="flex gap-2">
            <input
              value={value}
              placeholder={placeholder}
              onChange={(event) => update(index, event.target.value)}
              onPaste={(event) => {
                const items = splitListText(event.clipboardData.getData('text'))
                const selected = event.currentTarget.selectionStart !== event.currentTarget.selectionEnd
                if (!items || (value.trim() && !selected)) return
                event.preventDefault()
                replaceWithItems(index, items)
              }}
              className="min-w-0 flex-1 border border-forest/15 bg-ivory px-3 py-3 text-sm"
            />
            {splitListText(value) ? (
              <button
                type="button"
                className="px-2 text-sm text-forest"
                onClick={() => replaceWithItems(index, splitListText(value) ?? [value])}
              >
                Separar
              </button>
            ) : null}
            <button
              type="button"
              className="px-2 text-sm text-forest"
              onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
            >
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-3 border border-forest/20 px-3 py-2 text-sm text-forest"
        onClick={() => onChange([...values, ''])}
      >
        {addLabel}
      </button>
    </fieldset>
  )
}
