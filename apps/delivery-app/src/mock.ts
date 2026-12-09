// Sample data so the screens can be built before the delivery API exists (story G1).
export type DeliveryStatus = 'assigned' | 'out_for_delivery' | 'delivered';

export type Delivery = {
  id: string;
  orderCode: string;
  status: DeliveryStatus;
  customer: string;
  phone: string;
  address: string;
  distanceKm: number;
  items: string[];
  cod: string;
};

export const statusLabel: Record<DeliveryStatus, string> = {
  assigned: 'Assigned',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
};

export const deliveries: Delivery[] = [
  {
    id: '1',
    orderCode: 'A1042',
    status: 'assigned',
    customer: 'Nimal Perera',
    phone: '+94 77 123 4501',
    address: '12 Temple Road, Nugegoda',
    distanceKm: 3.2,
    items: ['Basmati rice, 2 kg', 'Milk 1 L, 2 units', 'Bananas, 1.5 kg'],
    cod: 'Rs. 1,720.00',
  },
  {
    id: '2',
    orderCode: 'A1040',
    status: 'out_for_delivery',
    customer: 'Ruwan Jayasinghe',
    phone: '+94 70 222 0303',
    address: 'Galle Road, Mount Lavinia',
    distanceKm: 4.6,
    items: ['Bread loaf, 2 units', 'Tomatoes, 1 kg'],
    cod: 'Rs. 860.00',
  },
  {
    id: '3',
    orderCode: 'A1039',
    status: 'delivered',
    customer: 'Sunil Fernando',
    phone: '+94 76 333 0404',
    address: 'High Level Road, Maharagama',
    distanceKm: 4.1,
    items: ['Cheese slices, 2 units'],
    cod: 'Rs. 3,020.00',
  },
];
