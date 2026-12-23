import '@fontsource/caprasimo/latin-400.css'
import '@fontsource-variable/familjen-grotesk/wght.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './oberflaeche/App'
import './oberflaeche/stil.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
