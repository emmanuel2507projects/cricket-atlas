import React, { lazy, Suspense } from 'react'
import { createHashRouter, RouterProvider, Outlet } from 'react-router-dom'
import { Navigation } from './components/layout/Navigation'
import { Footer } from './components/layout/Footer'

// Lazy-load pages for code splitting
const LandingPage = lazy(() => import('./pages/LandingPage'))
const AtlasPage = lazy(() => import('./pages/AtlasPage'))
const ParticipationPage = lazy(() => import('./pages/ParticipationPage'))
const ExplorerPage = lazy(() => import('./pages/ExplorerPage'))
const BehindTheDataPage = lazy(() => import('./pages/BehindTheDataPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-navy-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[#6B7A8D]">Loading…</p>
      </div>
    </div>
  )
}

function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#04080E' }}>
      <Navigation />
      <div className="flex-1 flex flex-col">
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}

// Atlas page has its own full-bleed layout (no footer scroll offset)
function AtlasLayout() {
  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'var(--color-surface)' }}>
      <Navigation />
      <div className="pt-14 flex-1 overflow-hidden">
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}

// Behind the Data: immersive editorial scroll experience
function BehindTheDataLayout() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#191B1A' }}>
      <Navigation />
      <div className="pt-14 flex-1 flex flex-col">
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}

const router = createHashRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'participation', element: <ParticipationPage /> },
      { path: 'participation/:story', element: <ParticipationPage /> },
      { path: 'explorer', element: <ExplorerPage /> },
      { path: 'about', element: <AboutPage /> },
    ],
  },
  {
    path: '/behind-the-data',
    element: <BehindTheDataLayout />,
    children: [{ index: true, element: <BehindTheDataPage /> }],
  },
  {
    path: '/quality',
    element: <BehindTheDataLayout />,
    children: [{ index: true, element: <BehindTheDataPage /> }],
  },
  {
    path: '/research',
    element: <BehindTheDataLayout />,
    children: [{ index: true, element: <BehindTheDataPage /> }],
  },
  {
    path: '/atlas',
    element: <AtlasLayout />,
    children: [
      { index: true, element: <AtlasPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
