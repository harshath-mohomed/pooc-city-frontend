import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { Page } from './Page';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Page titleKey="nav.home" /> },
      { path: '/products', element: <Page titleKey="nav.products" /> },
      { path: '/cart', element: <Page titleKey="nav.cart" /> },
      { path: '/orders', element: <Page titleKey="nav.orders" /> },
      { path: '/account', element: <Page titleKey="nav.account" /> },
    ],
  },
]);
