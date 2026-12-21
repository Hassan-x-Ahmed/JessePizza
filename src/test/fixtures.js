// Test fixtures only — never imported by the app. Shaped like the proposed
// BE-04 (variants) and BE-05 (option groups) wire format in BACKEND_UPDATES.md.
export const basicRow = {
  id: 1,
  name: 'Fixture Margherita',
  category: 'Test Pizzas',
  price: '1250.00',
  description: 'Tomato and basil',
  is_available: 1,
}

export const customizableRow = {
  id: 40,
  name: 'Fixture Build Your Own',
  category: 'Test Pizzas',
  price: '12.00',
  currency: 'USD',
  description: 'Pick a size, sauce and toppings',
  is_available: 1,
  variants: [
    { id: 1, name: 'Small 12"', price: '12.00', is_available: 1 },
    { id: 2, name: 'Medium 14"', price: '16.00', is_available: 1, is_default: true },
    { id: 3, name: 'Sheet', price: '38.00', is_available: 0 },
  ],
  option_groups: [
    {
      id: 10,
      name: 'Sauce',
      min_select: 1,
      max_select: 1,
      options: [
        { id: 101, name: 'Red sauce', price_delta: '0.00', is_available: 1, is_default: 1 },
        { id: 102, name: 'White garlic', price_delta: '1.00', is_available: 1 },
      ],
    },
    {
      id: 11,
      name: 'Crust',
      min_select: 1,
      max_select: 1,
      options: [
        { id: 111, name: 'Regular', price_delta: '0.00', is_available: 1 },
        { id: 112, name: 'Buttered garlic', price_delta: '0.75', is_available: 1 },
      ],
    },
    {
      id: 12,
      name: 'Toppings',
      min_select: 0,
      max_select: 2,
      options: [
        { id: 121, name: 'Pepperoni', price_delta: '1.50', is_available: 1 },
        { id: 122, name: 'Mushroom', price_delta: '1.50', is_available: 1 },
        { id: 123, name: 'Sausage', price_delta: '1.50', is_available: 1 },
        { id: 124, name: 'Anchovy', price_delta: '1.50', is_available: 0 },
      ],
    },
  ],
}

export const allCapabilities = { variants: true, options: true, instructions: true }
