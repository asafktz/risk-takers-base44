import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

if (window.location.pathname.startsWith('/watch/')) {
  import('./watch-main.jsx').then(({ default: WatchApp }) => root.render(<WatchApp />)).catch((error) => {
    console.error('Watch page failed to load', error)
    root.render(<main style={{ padding: 32, fontFamily: 'Arial, sans-serif' }}><h1>Watch page unavailable</h1><p>Please reload this page.</p></main>)
  })
} else {
  import('@/App.jsx').then(({ default: App }) => root.render(<App />))
}
