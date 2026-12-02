import { formatMoney } from '@/features/tours/money'
import { cn } from '@/utils/cn'

type PriceTone = 'forest' | 'ivory'

type PriceOption = {
  id: string
  amount: number
  label: string
}

const amountClass = 'text-2xl leading-none font-semibold md:text-[28px]'

export function PriceFigure({
  amount,
  label,
  tone = 'forest',
}: {
  amount: number
  label: string
  tone?: PriceTone
}) {
  const readable = label.trim().toLocaleLowerCase()
  return (
    <span className={cn('inline-flex items-baseline', tone === 'forest' ? 'text-forest' : 'text-ivory')}>
      <span className={amountClass}>{formatMoney(amount)}</span>
      {readable ? (
        <span className={cn('ml-1.5 text-sm leading-none font-normal', tone === 'ivory' && 'text-ivory/80')}>
          / {readable}
        </span>
      ) : null}
    </span>
  )
}

export function PublicPrice({
  prices,
  tone = 'forest',
  className,
}: {
  prices: PriceOption[]
  tone?: PriceTone
  className?: string
}) {
  if (prices.length === 0) return null
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-3 gap-y-1', className)}>
      {prices.map((option) => (
        <PriceFigure key={option.id} amount={option.amount} label={option.label} tone={tone} />
      ))}
    </p>
  )
}
