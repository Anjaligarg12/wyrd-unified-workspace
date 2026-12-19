import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/layouts/AppShell';
import { ClientsPage } from '@/pages/ClientsPage';
import { DesignSystemPage } from '@/pages/DesignSystemPage';
import { FinancePage } from '@/pages/FinancePage';
import { HiringPage } from '@/pages/HiringPage';
import { HomePage } from '@/pages/HomePage';
import { MeetingPrepPage } from '@/pages/MeetingPrepPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { SalesPage } from '@/pages/SalesPage';
import { ProtectedRoute } from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute moduleId="home" redirectOnDeny>
            <HomePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'projects',
        element: (
          <ProtectedRoute moduleId="projects">
            <ProjectsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'clients',
        element: (
          <ProtectedRoute moduleId="clients">
            <ClientsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'clients/:clientId/prep',
        element: (
          <ProtectedRoute moduleId="clients">
            <MeetingPrepPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'finance',
        element: (
          <ProtectedRoute moduleId="finance">
            <FinancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'hiring',
        element: (
          <ProtectedRoute moduleId="hiring">
            <HiringPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'sales',
        element: (
          <ProtectedRoute moduleId="sales">
            <SalesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'design-system',
        element: (
          <ProtectedRoute moduleId="design-system">
            <DesignSystemPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
