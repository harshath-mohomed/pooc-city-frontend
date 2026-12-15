import { createBrowserRouter } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './Layout';
import { LoginPage } from './LoginPage';
import { Page } from './Page';
import { CategoriesPage } from './pages/CategoriesPage';
import { ProductFormPage } from './pages/ProductFormPage';
import { ProductsPage } from './pages/ProductsPage';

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
          { path: '/products', element: <ProductsPage /> },
          { path: '/products/new', element: <ProductFormPage /> },
          { path: '/products/:id', element: <ProductFormPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/users', element: <Page title="Users" /> },
        ],
      },
    ],
  },
]);
