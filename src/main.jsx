import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import App from './App.jsx'
import { ToastProvider } from './components/ui/ToastProvider.jsx'

// Only force landing home once per browser tab (cold open).
// Do NOT rewrite the URL on every full reload — that breaks post-save redirects.
const FORCED_LANDING_SESSION_KEY = 'upstart:forced-landing'
if (typeof window !== 'undefined' && !sessionStorage.getItem(FORCED_LANDING_SESSION_KEY)) {
  sessionStorage.setItem(FORCED_LANDING_SESSION_KEY, '1')
  if (
    window.location.pathname !== '/' ||
    window.location.search ||
    window.location.hash
  ) {
    window.history.replaceState(null, '', '/')
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
)
