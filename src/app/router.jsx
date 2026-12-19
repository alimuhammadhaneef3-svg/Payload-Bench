import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from '../features/auth/ProtectedRoute'

const Landing = lazy(() => import('../features/public/Landing'))
const Features = lazy(() => import('../features/public/Features'))
const Docs = lazy(() => import('../features/public/Docs'))
const Login = lazy(() => import('../features/auth/Login'))
const Signup = lazy(() => import('../features/auth/Signup'))
const ForgotPassword = lazy(() => import('../features/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('../features/auth/ResetPassword'))
const Dashboard = lazy(() => import('../features/Dashboard'))
const Projects = lazy(() => import('../features/Projects'))
const Scenarios = lazy(() => import('../features/Scenarios'))
const ApiImport = lazy(() => import('../features/ApiImport'))
const ApiExplorer = lazy(() => import('../features/ApiExplorer'))
const LiveApiConsole = lazy(() => import('../features/LiveApiConsole'))
const ScenarioEditor = lazy(() => import('../features/ScenarioEditor'))
const CoverageMatrix = lazy(() => import('../features/CoverageMatrix'))
const Generate = lazy(() => import('../features/Generate'))
const Usage = lazy(() => import('../features/Usage'))

function PageLoader({ children }) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-muted">Loading workspace...</div>
      }
    >
      {children}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  { path: '/', element: <PageLoader><Landing /></PageLoader> },
  { path: '/features', element: <PageLoader><Features /></PageLoader> },
  { path: '/docs', element: <PageLoader><Docs /></PageLoader> },
  { path: '/login', element: <PageLoader><Login /></PageLoader> },
  { path: '/signup', element: <PageLoader><Signup /></PageLoader> },
  { path: '/forgot-password', element: <PageLoader><ForgotPassword /></PageLoader> },
  { path: '/reset-password', element: <PageLoader><ResetPassword /></PageLoader> },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <PageLoader><Dashboard /></PageLoader> },
      { path: 'projects', element: <PageLoader><Projects /></PageLoader> },
      { path: 'scenarios', element: <PageLoader><Scenarios /></PageLoader> },
      { path: 'projects/:projectId/import', element: <PageLoader><ApiImport /></PageLoader> },
      { path: 'projects/:projectId/apis/:specId', element: <PageLoader><ApiExplorer /></PageLoader> },
      { path: 'projects/:projectId/live-api', element: <PageLoader><LiveApiConsole /></PageLoader> },
      { path: 'projects/:projectId/scenarios', element: <PageLoader><Scenarios /></PageLoader> },
      { path: 'projects/:projectId/scenarios/:scenarioId', element: <PageLoader><ScenarioEditor /></PageLoader> },
      { path: 'projects/:projectId/coverage', element: <PageLoader><CoverageMatrix /></PageLoader> },
      { path: 'projects/:projectId/generate', element: <PageLoader><Generate /></PageLoader> },
      { path: 'settings/usage', element: <PageLoader><Usage /></PageLoader> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])