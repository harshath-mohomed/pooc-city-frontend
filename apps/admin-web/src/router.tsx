import { createBrowserRouter } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './Layout';
import { LoginPage } from './LoginPage';
import { Page } from './Page';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // everything else needs an admin login
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Page title="Orders" /> },
          { path: '/orders', element: <Page title="Orders" /> },
          { path: '/products', element: <Page title="Products" /> },
          { path: '/categories', element: <Page title="Categories" /> },
          { path: '/users', element: <Page title="Users" /> },
        ],
      },
    ],
  },
]);
