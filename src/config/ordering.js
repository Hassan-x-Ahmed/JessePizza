export const demo = import.meta.env.DEV && import.meta.env.MODE === 'demo'

// What the live order API (POST /api/orders, backend d43b762) accepts today.
// Sizes, options and instructions can be previewed but not ordered until
// POST /api/v2/orders (BE-06) exists. Flip these only when it is verified.
export const orderCapabilities = {
  variants: false,
  options: false,
  instructions: false,
}

export const quantityLimits = {
  // A plain dish is one line with quantity 1 (no duplicate dishes).
  basic: 1,
  // Proposed per-line limit for customizable items (BE-07).
  customizable: 20,
}

export const INSTRUCTIONS_MAX_LENGTH = 255

// orders.customer_name is VARCHAR(120); the server does not check it first.
export const CUSTOMER_NAME_MAX_LENGTH = 120

// After this long without an answer, an order is treated as "uncertain".
export const ORDER_TIMEOUT_MS = 20000
