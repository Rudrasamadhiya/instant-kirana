// Instant Kirana — tiny shared backend
// Express + Socket.io, in-memory.  npm install && npm start

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const data = require('./data');

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// ---------- helpers ----------
const ok = (res, body) => res.json({ ok: true, ...body });
const bad = (res, code, msg) => res.status(code).json({ ok: false, error: msg });
const newOtp = () => String(Math.floor(1000 + Math.random() * 9000));
const id = (p) => p + '_' + Math.random().toString(36).slice(2, 8);
const log = (...a) => console.log('[ik]', ...a);

const findOrder = (orderId) => data.orders.find(o => o.id === orderId);

// emit helpers
const toCustomer = (userId, event, payload) => io.to('cust:' + userId).emit(event, payload);
const toStore    = (storeId, event, payload) => io.to('store:' + storeId).emit(event, payload);
const toPartners = (event, payload)          => io.to('partners').emit(event, payload);
const toPartner  = (partnerId, event, payload)=> io.to('dp:' + partnerId).emit(event, payload);
const toAdmin    = (event, payload)          => io.to('admin').emit(event, payload);
const broadcastOrder = (o) => { toAdmin('order:updated', o); toCustomer(o.customerId, 'order:updated', o); toStore(o.storeId, 'order:updated', o); if (o.partnerId) toPartner(o.partnerId, 'order:updated', o); };

// ---------- auth ----------
// Demo OTP: 1234 always works.  /auth/otp/send is a no-op stub.
app.post('/auth/otp/send', (req, res) => {
  const { phone } = req.body || {};
  if (!phone) return bad(res, 400, 'phone required');
  log('OTP requested for', phone, '(use 1234)');
  ok(res, { sent: true });
});

app.post('/auth/otp/verify', (req, res) => {
  const { phone, otp, role, name } = req.body || {};
  if (otp !== '1234') return bad(res, 401, 'wrong OTP — use 1234');
  if (!['customer', 'kirana', 'delivery', 'admin'].includes(role)) return bad(res, 400, 'bad role');

  let user;
  if (role === 'customer') {
    user = data.customers.find(c => c.phone === phone);
    if (!user) {
      user = { id: id('cust'), phone, name: name || 'Guest', role };
      data.customers.push(user);
    } else if (name) user.name = name;
  } else if (role === 'kirana') {
    const s = data.stores.find(x => x.phone === phone) || data.stores[0];
    user = { id: s.id, phone: s.phone, name: s.owner, role, storeId: s.id };
  } else if (role === 'delivery') {
    const p = data.partners.find(x => x.phone === phone) || data.partners[0];
    user = { id: p.id, phone: p.phone, name: p.name, role, partnerId: p.id };
  } else {
    user = { id: 'admin', phone: 'admin', name: 'Ops', role };
  }
  ok(res, { token: 'tok_' + user.id, user });
});

// ---------- catalogue ----------
app.get('/stores', (_req, res) => ok(res, { stores: data.stores }));
app.get('/stores/:id', (req, res) => {
  const s = data.stores.find(x => x.id === req.params.id);
  if (!s) return bad(res, 404, 'not found');
  ok(res, { store: s });
});
app.get('/stores/:id/products', (req, res) => {
  ok(res, { products: data.products.filter(p => p.storeId === req.params.id) });
});
app.post('/stores/:id/status', (req, res) => {
  const s = data.stores.find(x => x.id === req.params.id);
  if (!s) return bad(res, 404, 'not found');
  s.isOpen = !!req.body.isOpen;
  toAdmin('store:updated', s);
  ok(res, { store: s });
});

// ---------- partners ----------
app.get('/partners', (_req, res) => ok(res, { partners: data.partners }));
app.post('/partners/:id/online', (req, res) => {
  const p = data.partners.find(x => x.id === req.params.id);
  if (!p) return bad(res, 404, 'not found');
  p.online = !!req.body.online;
  toAdmin('partner:updated', p);
  ok(res, { partner: p });
});
app.post('/partners/:id/location', (req, res) => {
  const p = data.partners.find(x => x.id === req.params.id);
  if (!p) return bad(res, 404, 'not found');
  p.lat = req.body.lat; p.lng = req.body.lng;
  // notify any active customer whose order this partner is delivering
  data.orders.filter(o => o.partnerId === p.id && o.status === 'picked').forEach(o => {
    toCustomer(o.customerId, 'delivery:location', { orderId: o.id, lat: p.lat, lng: p.lng });
  });
  res.json({ ok: true });
});

// ---------- orders ----------
app.post('/orders', (req, res) => {
  const { customerId, customerName, customerPhone, customerArea, storeId, items, payment } = req.body || {};
  if (!customerId || !items?.length || !storeId) return bad(res, 400, 'missing fields');

  const subtotal = items.reduce((a, x) => a + x.price * x.qty, 0);
  const deliveryFee = subtotal >= 199 ? 0 : 19;
  const total = subtotal + deliveryFee;
  const order = {
    id: 'IK' + Math.floor(1100 + Math.random() * 8900),
    customerId, customerName, customerPhone, customerArea,
    storeId, items, subtotal, deliveryFee, total,
    payment: payment || 'COD',
    status: 'placed',
    otp: newOtp(),
    placedAt: new Date().toISOString(),
    partnerId: null,
  };
  data.orders.unshift(order);
  log('order placed', order.id, '→ store', storeId);

  // notify store of incoming order (alert) + admin feed
  toStore(storeId, 'order:new', order);
  toAdmin('order:new', order);
  // customer also subscribes
  toCustomer(customerId, 'order:updated', order);
  ok(res, { order });
});

app.get('/orders', (req, res) => {
  const { customerId, storeId, partnerId, status, role } = req.query;
  let list = data.orders.slice();
  if (customerId) list = list.filter(o => o.customerId === customerId);
  if (storeId)    list = list.filter(o => o.storeId === storeId);
  if (partnerId)  list = list.filter(o => o.partnerId === partnerId);
  if (status)     list = list.filter(o => o.status === status);
  // delivery app feeds: include packed-and-unassigned for online partners
  if (role === 'delivery' && !partnerId) list = data.orders.filter(o => o.status === 'packed' && !o.partnerId);
  ok(res, { orders: list });
});

app.get('/orders/:id', (req, res) => {
  const o = findOrder(req.params.id);
  if (!o) return bad(res, 404, 'not found');
  // enrich with store + partner
  const store = data.stores.find(s => s.id === o.storeId);
  const partner = o.partnerId ? data.partners.find(p => p.id === o.partnerId) : null;
  ok(res, { order: o, store, partner });
});

const setStatus = (orderId, status, extra = {}) => {
  const o = findOrder(orderId);
  if (!o) return null;
  Object.assign(o, extra, { status });
  log('order', o.id, '→', status);
  broadcastOrder(o);
  return o;
};

app.post('/orders/:id/accept', (req, res) => {
  const o = setStatus(req.params.id, 'accepted');
  if (!o) return bad(res, 404, 'not found');
  ok(res, { order: o });
});

app.post('/orders/:id/reject', (req, res) => {
  const o = setStatus(req.params.id, 'cancelled', { cancelReason: 'rejected by store' });
  if (!o) return bad(res, 404, 'not found');
  ok(res, { order: o });
});

app.post('/orders/:id/packed', (req, res) => {
  const o = setStatus(req.params.id, 'packed');
  if (!o) return bad(res, 404, 'not found');
  // notify available delivery partners
  toPartners('delivery:available', { order: o });
  ok(res, { order: o });
});

app.post('/orders/:id/assign', (req, res) => {
  const { partnerId } = req.body || {};
  const partner = data.partners.find(p => p.id === partnerId);
  if (!partner) return bad(res, 404, 'partner not found');
  const o = findOrder(req.params.id);
  if (!o) return bad(res, 404, 'order not found');
  if (o.partnerId) return bad(res, 409, 'already assigned');
  o.partnerId = partnerId;
  broadcastOrder(o);
  ok(res, { order: o });
});

app.post('/orders/:id/picked', (req, res) => {
  const o = setStatus(req.params.id, 'picked');
  if (!o) return bad(res, 404, 'not found');
  ok(res, { order: o });
});

app.post('/orders/:id/deliver', (req, res) => {
  const { otp } = req.body || {};
  const o = findOrder(req.params.id);
  if (!o) return bad(res, 404, 'not found');
  if (o.otp !== String(otp)) return bad(res, 401, 'wrong delivery OTP');
  setStatus(req.params.id, 'delivered', { deliveredAt: new Date().toISOString() });
  ok(res, { order: o });
});

// ---------- admin overview ----------
app.get('/admin/overview', (_req, res) => {
  const today = data.orders.filter(o => true);
  const ordersToday = today.length;
  const gmv = today.reduce((a, o) => a + o.total, 0);
  const active = today.filter(o => ['placed', 'accepted', 'packed', 'picked'].includes(o.status)).length;
  const storesOpen = data.stores.filter(s => s.isOpen).length;
  ok(res, { ordersToday, gmv, active, storesOpen, stores: data.stores, partners: data.partners, recent: today.slice(0, 20) });
});

// ---------- sockets ----------
io.on('connection', (socket) => {
  socket.on('subscribe', ({ role, id }) => {
    if (role === 'customer') socket.join('cust:' + id);
    if (role === 'kirana')   socket.join('store:' + id);
    if (role === 'delivery') { socket.join('dp:' + id); socket.join('partners'); }
    if (role === 'admin')    socket.join('admin');
    socket.emit('subscribed', { role, id });
  });
  socket.on('disconnect', () => {});
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Instant Kirana backend listening on http://0.0.0.0:${PORT}`);
  console.log('Demo OTP for all logins: 1234');
});
