import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { initAnalytics } from './lib/analytics.js'
import './index.css'

initAnalytics()

createRoot(document.getElementById('root')).render(<App />)
