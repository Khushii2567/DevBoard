import { lazy } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { RouteError } from '@/components/common/ErrorBoundary'
import { AppLayout } from '@/components/layout/AppLayout'

// Each page is a separate chunk, so charts and drag-and-drop load only when needed.
const Dashboard = lazy(() => import('@/pages/DashboardPage'))
const Projects = lazy(() => import('@/pages/ProjectsPage'))
const ProjectDetails = lazy(() => import('@/pages/ProjectDetailsPage'))
const Board = lazy(() => import('@/pages/BoardPage'))
const Tasks = lazy(() => import('@/pages/TasksPage'))
const Calendar = lazy(() => import('@/pages/CalendarPage'))
const Analytics = lazy(() => import('@/pages/AnalyticsPage'))
const Settings = lazy(() => import('@/pages/SettingsPage'))
const NotFound = lazy(() => import('@/pages/NotFoundPage'))

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'projects', element: <Projects /> },
      { path: 'projects/:projectId', element: <ProjectDetails /> },
      { path: 'board', element: <Board /> },
      { path: 'tasks', element: <Tasks /> },
      { path: 'calendar', element: <Calendar /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
