import { StrictMode } from 'react-dom/client'
import { createRoot } from 'react-dom/client'
import App from './App'

import './index.css'

createRoot(
  <StrictMode>
    <App />
  </StrictMode>
)
