export type Store = {
  id: string;
  name: string;
  owner: string;
  area: string;
  city: string;
  rating: number;
  reviews: number;
  eta: number; // minutes
  distanceKm: number;
  minOrder: number;
  isOpen: boolean;
  banner: string;
  tags: string[];
};

export type Product = {
  id: string;
  storeId: string;
  name: string;
  nameHi?: string;
  category: string;
  price: number;
  mrp: number;
  unit: string;
  image: string;
  inStock: boolean;
};

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'packed'
  | 'picked'
  | 'delivered'
  | 'cancelled';

export type Order = {
  id: string;
  storeId: string;
  customerName: string;
  customerArea: string;
  items: { productId: string; name: string; qty: number; price: number; unit: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  placedAt: string; // ISO
  payment: 'UPI' | 'COD' | 'Card';
  otp: string;
  partnerId?: string;
};

export type Partner = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  rating: number;
  online: boolean;
  todayDeliveries: number;
  todayEarnings: number;
};

const photo = (seed: string) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;
const food = (seed: string) => `https://picsum.photos/seed/${encodeURIComponent('food-' + seed)}/400/400`;

export const stores: Store[] = [
  {
    id: 'st-001',
    name: 'Sharma Kirana Bhandar',
    owner: 'Ramesh Sharma',
    area: 'MP Nagar',
    city: 'Bhopal',
    rating: 4.6,
    reviews: 1284,
    eta: 22,
    distanceKm: 0.8,
    minOrder: 99,
    isOpen: true,
    banner: photo('sharma'),
    tags: ['Grocery', 'Dairy', 'Snacks'],
  },
  {
    id: 'st-002',
    name: 'Verma General Store',
    owner: 'Suresh Verma',
    area: 'Arera Colony',
    city: 'Bhopal',
    rating: 4.4,
    reviews: 802,
    eta: 28,
    distanceKm: 1.4,
    minOrder: 149,
    isOpen: true,
    banner: photo('verma'),
    tags: ['Grocery', 'Beverages'],
  },
  {
    id: 'st-003',
    name: 'Jain Daily Needs',
    owner: 'Mahesh Jain',
    area: 'New Market',
    city: 'Bhopal',
    rating: 4.7,
    reviews: 1956,
    eta: 18,
    distanceKm: 0.5,
    minOrder: 99,
    isOpen: true,
    banner: photo('jain'),
    tags: ['Grocery', 'Vegetables', 'Fruits'],
  },
  {
    id: 'st-004',
    name: 'Patel Provision',
    owner: 'Hiren Patel',
    area: 'Habibganj',
    city: 'Bhopal',
    rating: 4.2,
    reviews: 318,
    eta: 35,
    distanceKm: 2.1,
    minOrder: 199,
    isOpen: false,
    banner: photo('patel'),
    tags: ['Household', 'Personal Care'],
  },
];

const baseProducts: Omit<Product, 'storeId'>[] = [
  { id: 'p-amul-500', name: 'Amul Taaza Toned Milk', nameHi: 'अमूल ताज़ा दूध', category: 'Dairy', price: 28, mrp: 30, unit: '500 ml', image: food('milk'), inStock: true },
  { id: 'p-bread', name: 'Britannia Brown Bread', nameHi: 'ब्राउन ब्रेड', category: 'Bakery', price: 45, mrp: 50, unit: '400 g', image: food('bread'), inStock: true },
  { id: 'p-onion', name: 'Onion (Loose)', nameHi: 'प्याज', category: 'Vegetables', price: 32, mrp: 40, unit: '1 kg', image: food('onion'), inStock: true },
  { id: 'p-tomato', name: 'Tomato (Loose)', nameHi: 'टमाटर', category: 'Vegetables', price: 28, mrp: 35, unit: '1 kg', image: food('tomato'), inStock: true },
  { id: 'p-banana', name: 'Yelakki Banana', nameHi: 'केला', category: 'Fruits', price: 65, mrp: 75, unit: '1 dozen', image: food('banana'), inStock: true },
  { id: 'p-rice', name: 'Daawat Basmati Rice', nameHi: 'बासमती चावल', category: 'Grocery', price: 220, mrp: 280, unit: '1 kg', image: food('rice'), inStock: true },
  { id: 'p-atta', name: 'Aashirvaad Atta', nameHi: 'आटा', category: 'Grocery', price: 245, mrp: 310, unit: '5 kg', image: food('atta'), inStock: true },
  { id: 'p-oil', name: 'Fortune Sunflower Oil', nameHi: 'तेल', category: 'Grocery', price: 165, mrp: 180, unit: '1 L', image: food('oil'), inStock: true },
  { id: 'p-chips', name: 'Lays Magic Masala', nameHi: 'चिप्स', category: 'Snacks', price: 18, mrp: 20, unit: '52 g', image: food('chips'), inStock: true },
  { id: 'p-coke', name: 'Coca Cola', nameHi: 'कोला', category: 'Beverages', price: 38, mrp: 40, unit: '750 ml', image: food('coke'), inStock: true },
  { id: 'p-soap', name: 'Dove Beauty Bar', nameHi: 'साबुन', category: 'Personal Care', price: 65, mrp: 75, unit: '100 g', image: food('soap'), inStock: true },
  { id: 'p-detergent', name: 'Surf Excel Powder', nameHi: 'डिटर्जेंट', category: 'Household', price: 145, mrp: 160, unit: '1 kg', image: food('det'), inStock: true },
];

export const products: Product[] = stores.flatMap(s =>
  baseProducts.map(p => ({ ...p, id: `${s.id}-${p.id}`, storeId: s.id }))
);

export const categories = [
  { key: 'Vegetables', icon: '🥕' },
  { key: 'Fruits', icon: '🍎' },
  { key: 'Dairy', icon: '🥛' },
  { key: 'Bakery', icon: '🍞' },
  { key: 'Grocery', icon: '🛒' },
  { key: 'Snacks', icon: '🍪' },
  { key: 'Beverages', icon: '🥤' },
  { key: 'Personal Care', icon: '🧼' },
  { key: 'Household', icon: '🧺' },
];

export const initialOrders: Order[] = [
  {
    id: 'IK1042',
    storeId: 'st-001',
    customerName: 'Priya Singh',
    customerArea: 'MP Nagar Zone 2',
    items: [
      { productId: 'st-001-p-amul-500', name: 'Amul Taaza Milk', qty: 2, price: 28, unit: '500 ml' },
      { productId: 'st-001-p-bread', name: 'Britannia Brown Bread', qty: 1, price: 45, unit: '400 g' },
    ],
    subtotal: 101,
    deliveryFee: 19,
    total: 120,
    status: 'placed',
    placedAt: new Date(Date.now() - 60_000).toISOString(),
    payment: 'UPI',
    otp: '4421',
  },
  {
    id: 'IK1041',
    storeId: 'st-001',
    customerName: 'Anil Khanna',
    customerArea: 'Bittan Market',
    items: [
      { productId: 'st-001-p-rice', name: 'Daawat Basmati Rice', qty: 1, price: 220, unit: '1 kg' },
      { productId: 'st-001-p-oil', name: 'Fortune Sunflower Oil', qty: 1, price: 165, unit: '1 L' },
    ],
    subtotal: 385,
    deliveryFee: 19,
    total: 404,
    status: 'packed',
    placedAt: new Date(Date.now() - 14 * 60_000).toISOString(),
    payment: 'COD',
    otp: '7732',
    partnerId: 'dp-01',
  },
  {
    id: 'IK1038',
    storeId: 'st-003',
    customerName: 'Meera Joshi',
    customerArea: 'New Market',
    items: [
      { productId: 'st-003-p-banana', name: 'Yelakki Banana', qty: 1, price: 65, unit: '1 dozen' },
      { productId: 'st-003-p-tomato', name: 'Tomato', qty: 2, price: 28, unit: '1 kg' },
    ],
    subtotal: 121,
    deliveryFee: 15,
    total: 136,
    status: 'delivered',
    placedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
    payment: 'UPI',
    otp: '0911',
  },
];

export const partners: Partner[] = [
  { id: 'dp-01', name: 'Rohit Yadav', phone: '+91 98765 11111', vehicle: 'MP-04 ZX 1234 (Bike)', rating: 4.8, online: true, todayDeliveries: 14, todayEarnings: 520 },
  { id: 'dp-02', name: 'Sanjay Kumar', phone: '+91 98765 22222', vehicle: 'MP-04 AB 4321 (Scooter)', rating: 4.6, online: true, todayDeliveries: 9, todayEarnings: 340 },
  { id: 'dp-03', name: 'Imran Khan', phone: '+91 98765 33333', vehicle: 'Bicycle', rating: 4.5, online: false, todayDeliveries: 0, todayEarnings: 0 },
];

export const cityStats = {
  ordersToday: 487,
  gmvToday: 162540,
  activeDeliveries: 12,
  storesOpen: 38,
  hourly: [4, 6, 9, 14, 22, 31, 44, 52, 61, 58, 49, 33, 21, 12, 6, 3],
};
