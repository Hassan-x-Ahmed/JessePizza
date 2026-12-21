import '@fontsource/lobster/latin-400.css'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/fraunces/full-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Entrance and reveal animations only run when the visitor allows motion and
// the browser can report visibility. Otherwise everything is simply shown.
const motionOk =
  window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window
if (motionOk) document.documentElement.classList.add('motion-ok')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
