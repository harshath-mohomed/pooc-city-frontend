import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { Page } from './Page';

export const router = createBrowserRouter([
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
]);
