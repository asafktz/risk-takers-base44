import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

if (window.location.pathname.startsWith('/watch/')) {
  import('./watch-main.jsx').then(({ default: WatchApp }) => root.render(<WatchApp />))
} else {
  import('@/App.jsx').then(({ default: App }) => root.render(<App />))
}
