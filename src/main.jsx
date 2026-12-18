import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { oldLinks } from './navigation'
import App from './App'

export default function mount(Page, access) {
  if (access === 'home' && oldLinks.has(location.hash)) {
    location.replace(oldLinks.get(location.hash))
    return
  }
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App access={access}>
        <Page />
      </App>
    </StrictMode>,
  )
}
