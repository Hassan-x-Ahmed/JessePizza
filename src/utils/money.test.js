import { describe, expect, it } from 'vitest'
import { formatPrice, toMinorUnits } from './money.js'

describe('toMinorUnits', () => {
  it('reads decimal strings and numbers exactly', () => {
    expect(toMinorUnits('1250.00')).toBe(125000)
    expect(toMinorUnits('12.75')).toBe(1275)
    expect(toMinorUnits(550)).toBe(55000)
    expect(toMinorUnits('0.10')).toBe(10)
  })

  it('rejects missing, zero, negative and non-numeric prices', () => {
    for (const value of [null, undefined, '', '0', 0, '0.00', -5, '-5', 'abc', '12,50', Number.NaN, {}]) {
      expect(toMinorUnits(value), String(value)).toBeNull()
    }
  })
})

describe('formatPrice', () => {
  it('shows rupees with grouping and only meaningful decimals', () => {
    expect(formatPrice(125000, 'PKR')).toBe('Rs. 1,250')
    expect(formatPrice(125050, 'PKR')).toBe('Rs. 1,250.50')
  })

  it('shows dollars in standard form without converting', () => {
    expect(formatPrice(1275, 'USD')).toBe('$12.75')
    expect(formatPrice(125000, 'USD')).toBe('$1,250.00')
  })
})
