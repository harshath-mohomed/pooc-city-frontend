import { createBrowserRouter } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './Layout';
import { LoginPage } from './LoginPage';
import { Page } from './Page';
import { RegisterPage } from './RegisterPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:id', element: <ProductDetailPage /> },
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
