export function formatMoney(amount, currencyCode, { decimals = 0 } = {}) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}

export const formatNumber = (value) => new Intl.NumberFormat('en-US').format(value)

/** "on_leave" -> "On leave" */
export function humanize(value) {
  const words = value.replaceAll('_', ' ')

  return words.charAt(0).toUpperCase() + words.slice(1)
}
