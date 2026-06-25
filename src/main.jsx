import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import "./index.css"

import Intro from './pages/Intro/Intro'
import Gate from './pages/Gate/Gate'
import Hall from './pages/Hall/Hall'


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Intro />} />
      <Route path="/gate" element={<Gate />} />
      <Route path="/hall" element={<Hall />} />
    </Routes>
  </BrowserRouter>
)
