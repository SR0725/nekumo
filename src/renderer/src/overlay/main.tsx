import React from 'react'
import { createRoot } from 'react-dom/client'
import OverlayApp from './overlayApp'
import '@renderer/index.css'

const container = document.getElementById('overlay-root')
if (!container) {
  throw new Error('overlay-root not found')
}

createRoot(container).render(
  <React.StrictMode>
    <OverlayApp />
  </React.StrictMode>
)

