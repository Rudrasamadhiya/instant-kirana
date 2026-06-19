// In-memory seed data. No DB required — restart server to reset.

const stores = [
  { id: 'st-001', name: 'Sharma Kirana Bhandar', owner: 'Ramesh Sharma', phone: '9876511111', area: 'MP Nagar', city: 'Bhopal', rating: 4.6, eta: 22, distanceKm: 0.8, minOrder: 99, isOpen: true, banner: 'https://picsum.photos/seed/sharma/600/400' },
  { id: 'st-002', name: 'Verma General Store',   owner: 'Suresh Verma',  phone: '9876522222', area: 'Arera Colony', city: 'Bhopal', rating: 4.4, eta: 28, distanceKm: 1.4, minOrder: 149, isOpen: true, banner: 'https://picsum.photos/seed/verma/600/400' },
  { id: 'st-003', name: 'Jain Daily Needs',      owner: 'Mahesh Jain',   phone: '9876533333', area: 'New Market',  city: 'Bhopal', rating: 4.7, eta: 18, distanceKm: 0.5, minOrder: 99, isOpen: true, banner: 'https://picsum.photos/seed/jain/600/400' },
];

const baseProducts = [
  { sku: 'milk',  name: 'Amul Taaza Toned Milk',  category: 'Dairy',       price: 28,  mrp: 30,  unit: '500 ml' },
  { sku: 'bread', name: 'Britannia Brown Bread',  category: 'Bakery',      price: 45,  mrp: 50,  unit: '400 g'  },
  { sku: 'onion', name: 'Onion (Loose)',          category: 'Vegetables',  price: 32,  mrp: 40,  unit: '1 kg'   },
  { sku: 'tom',   name: 'Tomato (Loose)',         category: 'Vegetables',  price: 28,  mrp: 35,  unit: '1 kg'   },
  { sku: 'ban',   name: 'Yelakki Banana',         category: 'Fruits',      price: 65,  mrp: 75,  unit: '1 dozen'},
  { sku: 'rice',  name: 'Daawat Basmati Rice',    category: 'Grocery',     price: 220, mrp: 280, unit: '1 kg'   },
  { sku: 'atta',  name: 'Aashirvaad Atta',        category: 'Grocery',     price: 245, mrp: 310, unit: '5 kg'   },
  { sku: 'oil',   name: 'Fortune Sunflower Oil',  category: 'Grocery',     price: 165, mrp: 180, unit: '1 L'    },
  { sku: 'chips', name: 'Lays Magic Masala',      category: 'Snacks',      price: 18,  mrp: 20,  unit: '52 g'   },
  { sku: 'coke',  name: 'Coca Cola',              category: 'Beverages',   price: 38,  mrp: 40,  unit: '750 ml' },
  { sku: 'soap',  name: 'Dove Beauty Bar',        category: 'Personal Care', price: 65, mrp: 75, unit: '100 g' },
  { sku: 'det',   name: 'Surf Excel Powder',      category: 'Household',   price: 145, mrp: 160, unit: '1 kg'   },
];

const products = stores.flatMap(s =>
  baseProducts.map(p => ({
    id: `${s.id}-${p.sku}`,
    storeId: s.id,
    name: p.name,
    category: p.category,
    price: p.price,
    mrp: p.mrp,
    unit: p.unit,
    image: `https://picsum.photos/seed/${s.id}-${p.sku}/300/300`,
    inStock: true,
  }))
);

const partners = [
  { id: 'dp-01', name: 'Rohit Yadav',   phone: '9876544441', vehicle: 'MP-04 ZX 1234 (Bike)',    rating: 4.8, online: true,  lat: 23.2599, lng: 77.4126 },
  { id: 'dp-02', name: 'Sanjay Kumar',  phone: '9876544442', vehicle: 'MP-04 AB 4321 (Scooter)', rating: 4.6, online: true,  lat: 23.2611, lng: 77.4080 },
  { id: 'dp-03', name: 'Imran Khan',    phone: '9876544443', vehicle: 'Bicycle',                 rating: 4.5, online: false, lat: 23.2570, lng: 77.4099 },
];

const customers = []; // populated on OTP verify
const orders = [];     // populated as they come in
const admins = [{ phone: 'admin', name: 'Ops Admin' }];

module.exports = { stores, products, partners, customers, orders, admins };
