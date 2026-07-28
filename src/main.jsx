/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import "./index.css"

// Suppress THREE.Clock deprecation warning coming from @react-three/fiber
const originalWarn = console.warn;
console.warn = (...args) => {
  if (
    args[0] &&
    typeof args[0] === 'string' &&
    args[0].includes('THREE.Clock: This module has been deprecated')
  ) {
    return;
  }
  originalWarn(...args);
};

const Intro = lazy(() => import('./pages/Intro/Intro'))
const Gate = lazy(() => import('./pages/Gate/Gate'))
const Hall = lazy(() => import('./pages/Hall/Hall'))
const Room = lazy(() => import('./pages/Room/Room'))
import { ButlerProvider } from './context/ButlerContext.jsx'

createRoot(document.getElementById('root')).render(
  <ButlerProvider>
    <BrowserRouter>
      <Suspense fallback={<div style={{ width: '100vw', height: '100vh', background: '#000' }} />}>
        <Routes>
          <Route path="/" element={<Intro />} />
          <Route path="/gate" element={<Gate />} />
          <Route path="/hall" element={<Hall />} />
          <Route path="/room" element={<Room />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </ButlerProvider>
)
