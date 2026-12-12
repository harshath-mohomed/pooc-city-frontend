import { createBrowserRouter } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './Layout';
import { LoginPage } from './LoginPage';
import { Page } from './Page';
import { RegisterPage } from './RegisterPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Page titleKey="nav.home" /> },
      { path: '/products', element: <Page titleKey="nav.products" /> },
      { path: '/cart', element: <Page titleKey="nav.cart" /> },
      {
        // pages that need a login
        element: <RequireAuth />,
        children: [
          { path: '/orders', element: <Page titleKey="nav.orders" /> },
          { path: '/account', element: <Page titleKey="nav.account" /> },
        ],
      },
    ],
  },
]);
