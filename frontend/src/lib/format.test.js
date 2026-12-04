import { describe, expect, it } from 'vitest'
import { formatMoney, formatNumber, humanize } from './format'

describe('format', () => {
  it('formats money in the given currency', () => {
    expect(formatMoney(1234.5, 'USD', { decimals: 2 })).toBe('$1,234.50')
    expect(formatMoney(1800000, 'INR')).toBe('₹1,800,000')
  })

  it('groups large numbers', () => {
    expect(formatNumber(10000)).toBe('10,000')
  })

  it('turns enum values into labels', () => {
    expect(humanize('on_leave')).toBe('On leave')
  })
})
