import type { PricingOption, Tour, TourPrice } from '@/features/tours/catalog'

export function formatMoney(amount: number) {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`
}

export function formatAmount(amount: number) {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

export function pricingOptionsFor(tour: Pick<Tour, 'price' | 'pricingOptions'>): PricingOption[] {
  if (tour.pricingOptions && tour.pricingOptions.length > 0) {
    return [...tour.pricingOptions]
  }
  if (tour.price.mode === 'single') {
    return [{ id: 'standard', label: 'Per person', amount: tour.price.amount }]
  }
  return [
    { id: 'single', label: 'Single', amount: tour.price.single },
    { id: 'double', label: 'Double', amount: tour.price.double },
  ]
}

export function formatTourPrice(price: TourPrice) {
  if (price.mode === 'single') {
    return formatMoney(price.amount)
  }
  return `${formatMoney(price.single)} individual / ${formatMoney(price.double)} doble`
}
