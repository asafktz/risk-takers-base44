import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import WatchPage from '@/pages/Watch'

export default function WatchApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/watch/:slug" element={<WatchPage />} />
      </Routes>
    </BrowserRouter>
  )
}
