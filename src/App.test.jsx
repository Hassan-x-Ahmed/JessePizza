import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'
import HeroBanner from './components/HeroBanner.jsx'

describe('HeroBanner', () => {
  it('renders the title, subtitle and tagline it is given', () => {
    render(<HeroBanner title="Test title" subtitle="Test subtitle" tagline="Test tagline" />)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Test title')
    expect(screen.getByText('Test subtitle')).toBeTruthy()
    expect(screen.getByText('Test tagline')).toBeTruthy()
  })
})

describe('App', () => {
  it('points Browse menu at the menu section', () => {
    render(<App />)

    const link = screen.getByRole('link', { name: 'Browse menu' })
    const target = document.querySelector(link.getAttribute('href'))
    expect(target).toBe(screen.getByRole('region', { name: 'Menu' }))
  })

  it('shows the admin notice as plain text, not a link or button', () => {
    render(<App />)

    const notice = screen.getByText('Admin · Coming soon')
    expect(notice.closest('a, button')).toBeNull()
  })
})
