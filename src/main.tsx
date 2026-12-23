import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './oberflaeche/App'
import './stil/thema.css'
import './stil/stil.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
