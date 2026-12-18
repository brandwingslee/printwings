import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './auth.jsx'
import { SettingsProvider } from './settings.jsx'
import './styles.css'
import './extra.css'

// 예전 주소(#/products 등)로 들어오면 새 주소로 옮겨요
if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1))

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  </React.StrictMode>
)
