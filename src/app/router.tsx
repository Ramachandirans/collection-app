import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import AuthLayout from '../layouts/AuthLayout'
import LoginPage from '../pages/LoginPage'
import CollectionsPage from '../pages/CollectionsPage'
import CustomersPage from '../pages/CustomersPage'
import CustomerDetailPage from '../pages/CustomerDetailPage'
import RoutesPage from '../pages/RoutesPage'
import SuperAdminPage from '../pages/SuperAdminPage'
import NotFoundPage from '../pages/NotFoundPage'
import { AuthGuard, RoleGuard } from './guards'

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <AuthGuard />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <CollectionsPage /> },
          { path: '/collections', element: <CollectionsPage /> },
          { path: '/customers', element: <CustomersPage /> },
          { path: '/customers/:customerId', element: <CustomerDetailPage /> },
          { path: '/routes', element: <RoutesPage /> },
          {
            element: <RoleGuard allowedRoles={['super-admin']} />,
            children: [{ path: '/super-admin', element: <SuperAdminPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
