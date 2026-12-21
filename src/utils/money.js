// Money is handled in integer minor units (cents, paisa) to avoid float errors.
const MINOR_DIGITS = 2
const FACTOR = 10 ** MINOR_DIGITS

// Accepts a positive number or decimal string such as "1250.00". Returns null otherwise.
// With allowZero, 0 is accepted too (free choices such as a sauce).
export function toMinorUnits(value, { allowZero = false } = {}) {
  let amount
  if (typeof value === 'number') amount = value
  else if (typeof value === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(value)) amount = Number(value)
  else return null

  if (!Number.isFinite(amount) || amount < 0 || (amount === 0 && !allowZero)) return null
  return Math.round(amount * FACTOR)
}

// Formats in the currency the data is actually in; never converts.
// PKR: "Rs. 1,250", decimals only when meaningful. Others: standard currency format.
export function formatPrice(minor, currency) {
  const major = minor / FACTOR
  if (currency === 'PKR') {
    const hasFraction = minor % FACTOR !== 0
    return `Rs. ${major.toLocaleString('en-US', {
      minimumFractionDigits: hasFraction ? MINOR_DIGITS : 0,
      maximumFractionDigits: MINOR_DIGITS,
    })}`
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(major)
}
