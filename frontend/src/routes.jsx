import { Navigate } from 'react-router'
import { AppLayout } from '@/components/AppLayout'
import { Loading } from '@/components/Loading'
import { EmployeeListPage } from '@/features/employees/EmployeeListPage'

/** Loads a page's code only when it is first visited. */
const page = (load, name) => async () => ({ Component: (await load())[name] })

const formPage = page(() => import('@/features/employees/EmployeeFormPage'), 'EmployeeFormPage')

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    hydrateFallbackElement: <Loading />,
    children: [
      { index: true, element: <Navigate to="/employees" replace /> },
      { path: 'employees', element: <EmployeeListPage /> },
      { path: 'employees/new', lazy: formPage },
      {
        path: 'employees/:id',
        lazy: page(() => import('@/features/employees/EmployeeDetailPage'), 'EmployeeDetailPage'),
      },
      { path: 'employees/:id/edit', lazy: formPage },
      {
        path: 'insights',
        lazy: page(() => import('@/features/insights/InsightsPage'), 'InsightsPage'),
      },
      { path: '*', element: <p>Page not found.</p> },
    ],
  },
]
