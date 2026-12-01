import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/presentation/layouts/AppLayout'
import { AdminUsersPage } from '@/presentation/pages/AdminUsersPage'
import { ApplicationsPage } from '@/presentation/pages/ApplicationsPage'
import { AuthCallbackPage } from '@/presentation/pages/AuthCallbackPage'
import { ChatPage } from '@/presentation/pages/ChatPage'
import { DashboardPage } from '@/presentation/pages/DashboardPage'
import { DocumentsPage } from '@/presentation/pages/DocumentsPage'
import { InterviewsPage } from '@/presentation/pages/InterviewsPage'
import { JobsPage } from '@/presentation/pages/JobsPage'
import { LoginPage } from '@/presentation/pages/LoginPage'
import { NotFoundPage } from '@/presentation/pages/NotFoundPage'

// Guards (RequireAuth / RequireRole) se añaden en W1.
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <ChatPage /> },
      { path: '/c/:conversationId', element: <ChatPage /> },
      { path: '/jobs', element: <JobsPage /> },
      { path: '/applications', element: <ApplicationsPage /> },
      { path: '/interviews', element: <InterviewsPage /> },
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/documents', element: <DocumentsPage /> },
      { path: '/admin/users', element: <AdminUsersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
