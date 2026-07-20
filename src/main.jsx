import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import "./index.css"

import Intro from './pages/Intro/Intro'
import Hall from './pages/Hall/Hall'
import Room from './pages/Room/Room'
import Gate from './pages/Gate/Gate'
import { ButlerProvider } from './context/ButlerContext.jsx'


createRoot(document.getElementById('root')).render(
  <ButlerProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route path="/gate" element={<Gate />} />
        <Route path="/hall" element={<Hall />} />
        <Route path="/room" element={<Room />} />
      </Routes>
    </BrowserRouter>
  </ButlerProvider>
)
