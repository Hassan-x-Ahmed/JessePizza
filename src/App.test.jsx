import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'
import HeroBanner from './components/home/HeroBanner.jsx'
import { restaurant } from './config/restaurant.js'

describe('HeroBanner', () => {
  it('renders the copy and actions it is given', () => {
    render(
      <HeroBanner
        title="Test title"
        subtitle="Test subtitle"
        tagline="Test tagline"
        primaryAction={{ label: 'Primary', href: '#primary' }}
        secondaryAction={{ label: 'Secondary', href: 'tel:+10000000000' }}
      />,
    )

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Test title')
    expect(screen.getByText('Test subtitle')).toBeTruthy()
    expect(screen.getByText('Test tagline')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Primary' }).getAttribute('href')).toBe('#primary')
    expect(screen.getByRole('link', { name: 'Secondary' }).getAttribute('href')).toBe('tel:+10000000000')
  })
})

describe('Navigation', () => {
  it('sends each main link to its destination', () => {
    render(<App />)
    const nav = within(screen.getByRole('navigation', { name: 'Main' }))

    expect(nav.getByRole('link', { name: 'Menu' }).getAttribute('href')).toBe('#menu')
    expect(nav.getByRole('link', { name: 'Daily Specials' }).getAttribute('href')).toBe('#specials')
    expect(nav.getByRole('link', { name: 'Catering' }).getAttribute('href')).toBe('#catering')
    expect(nav.getByRole('link', { name: 'Visit Us' }).getAttribute('href')).toBe('#visit')
  })

  it('resolves every internal link to an anchor or a dedicated page', () => {
    const { container } = render(<App />)
    const hashes = [...container.querySelectorAll('a[href^="#"]')].map((link) => link.getAttribute('href'))

    expect(hashes.length).toBeGreaterThan(0)
    for (const hash of hashes) {
      if (hash !== '#specials' && hash !== '#catering') expect(document.querySelector(hash), hash).not.toBeNull()
    }
  })

  it.each([
    ['specials', 'Daily specials', 'See current specials'],
    ['catering', 'Catering', 'See catering menu'],
  ])('supports direct navigation and return from %s', (page, heading, action) => {
    const navigate = (hash) => act(() => {
      window.history.replaceState({}, '', '#' + hash)
      window.dispatchEvent(new Event('hashchange'))
    })
    navigate(page)
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeTruthy()
    expect(screen.getByRole('link', { name: action }).getAttribute('href')).toBe(restaurant.links[page])
    expect(screen.getByRole('link', { name: 'Browse the menu' }).getAttribute('href')).toBe('#menu')
    navigate('menu')
    expect(screen.getByRole('heading', { name: 'Our menu' })).toBeTruthy()
    navigate('top')
  })

  it('makes the wordmark a link back to the top', () => {
    render(<App />)
    const logo = screen.getByRole('link', { name: /Jessie’s Pizza, back to top/ })
    expect(logo.getAttribute('href')).toBe('#top')
  })
})

describe('Phone links', () => {
  it('uses the restaurant tel link for every call action', () => {
    render(<App />)
    const callLinks = screen
      .getAllByRole('link')
      .filter((link) => /call|438-3900/i.test(link.textContent))

    expect(callLinks.length).toBeGreaterThanOrEqual(3)
    for (const link of callLinks) expect(link.getAttribute('href')).toBe(restaurant.phone.href)
    expect(screen.getByRole('link', { name: 'Call to order' })).toBeTruthy()
  })
})

describe('Mobile menu', () => {
  function openMenu() {
    const button = screen.getByRole('button', { name: 'Open menu' })
    button.focus()
    fireEvent.click(button)
    return button
  }

  it('starts closed and hidden from assistive technology', () => {
    render(<App />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded')).toBe('false')
  })

  it('opens with every destination, focuses inside and locks scrolling', () => {
    render(<App />)
    const button = openMenu()
    const dialog = screen.getByRole('dialog', { name: 'Site navigation' })
    const links = within(dialog)

    expect(button.getAttribute('aria-expanded')).toBe('true')
    for (const name of ['Menu', 'Daily Specials', 'Catering', 'Visit Us']) expect(links.getByRole('link', { name })).toBeTruthy()
    expect(links.getByRole('link', { name: /Call restaurant/ }).getAttribute('href')).toBe(restaurant.phone.href)
    expect(links.getByRole('link', { name: /Get directions/ }).getAttribute('href')).toBe(restaurant.directionsUrl)
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('closes on Escape and returns focus to the menu button', () => {
    render(<App />)
    const button = openMenu()
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(button)
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes with the close button and after choosing a link', () => {
    render(<App />)
    openMenu()
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    openMenu()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Visit Us' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps Tab focus inside the open menu', () => {
    render(<App />)
    openMenu()
    const dialog = screen.getByRole('dialog')
    const items = dialog.querySelectorAll('a[href], button')
    const last = items[items.length - 1]

    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(items[0])

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })
})

describe('Homepage sections', () => {
  it('shows the three featured categories as links to the menu', () => {
    render(<App />)
    const list = screen.getByRole('heading', { name: 'What’s cooking?' }).closest('section').querySelector('ul')
    const cards = within(list).getAllByRole('link')

    expect(cards).toHaveLength(3)
    for (const name of ['Pizza', 'Wings', 'Hoagies']) {
      expect(within(list).getByRole('link', { name }).getAttribute('href')).toBe('#menu')
    }
  })

  it('links the promotional cards to the local information pages', () => {
    render(<App />)
    const promos = within(screen.getByRole('region', { name: 'Specials and catering' }))

    expect(promos.getByRole('link', { name: /Daily specials/ }).getAttribute('href')).toBe('#specials')
    expect(promos.getByRole('link', { name: /Catering/ }).getAttribute('href')).toBe('#catering')
  })

  it('keeps the concept disclosure visible', () => {
    render(<App />)
    expect(screen.getAllByText(/not the official/).length).toBeGreaterThanOrEqual(2)
  })

  it('shows the admin notice as plain text, not a link or button', () => {
    render(<App />)
    const notice = screen.getByText('Admin · Coming soon')
    expect(notice.closest('a, button')).toBeNull()
    expect(screen.queryByRole('link', { name: /admin/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /admin/i })).toBeNull()
  })
})
