/**
 * Instant Kirana — FULLY AUTOMATIC category importer (runs in your browser).
 *
 * Does the whole "open page → copy → next" loop for you, for EVERY category,
 * using a hidden same-site frame (a real navigation, which Open Food Facts
 * trusts — unlike fetch, which it blocks). No copy-paste, no key presses.
 *
 * HOW TO USE:
 *   1. In your signed-in Chrome, open  https://in.openfoodfacts.org
 *   2. F12 → Console.  (If it says paste blocked, type:  allow pasting )
 *   3. Set ADMIN_KEY below, paste this whole file, Enter. Leave the tab open.
 *   4. When done, repeat on  https://in.openbeautyfacts.org  for soaps/shampoo.
 *
 * Safe to stop (close tab) and re-paste — already-imported products are
 * skipped, and finished categories fast-forward in seconds.
 */
(async () => {
  const ADMIN_KEY = 'ik226';                 // ← your admin key
  const SVC = 'https://instant-kirana-product-service.vercel.app';
  const PAGE_DELAY_MS = 2500;                 // be polite to OFF servers

  const isBeauty = location.host.includes('beauty');
  const FOOD = [
    ['dairies','Dairy'],['snacks','Snacks'],['beverages','Beverages'],
    ['breakfast-cereals','Grocery'],['spices','Spices'],['oils','Oil'],
    ['chocolates','Snacks'],['noodles','Grocery'],['ice-creams','Ice Cream'],
    ['flours','Grocery'],['rices','Grocery'],['legumes','Grocery'],
    ['biscuits-and-cakes','Snacks'],['teas','Beverages'],['coffees','Beverages'],
    ['juices','Beverages'],['sodas','Beverages'],['waters','Beverages'],
    ['sweets','Snacks'],['candies','Snacks'],['sauces','Grocery'],
    ['pickles','Grocery'],['jams','Grocery'],['breads','Bakery'],
    ['baby-foods','Baby Care'],['frozen-foods','Frozen'],['ready-meals','Grocery'],
    ['papads','Grocery'],['ghees','Dairy'],['paneers','Dairy'],
    ['indian-snacks','Snacks'],['namkeens','Snacks'],['yogurts','Dairy'],
    ['cheeses','Dairy'],['butters','Dairy'],['honeys','Grocery'],
    ['dried-fruits','Grocery'],['nuts','Grocery'],['energy-drinks','Beverages'],
  ];
  const BEAUTY = [
    ['soaps','Personal Care'],['shampoos','Personal Care'],['toothpastes','Personal Care'],
    ['hair-oils','Personal Care'],['creams','Personal Care'],['deodorants','Personal Care'],
    ['talcum-powders','Personal Care'],
  ];
  const CATS = isBeauty ? BEAUTY : FOOD;
  const FIELDS = 'product_name,brands,quantity,code,image_front_url,image_packaging_url,image_ingredients_url,image_nutrition_url';
  const hiRes = (u) => u ? u.replace(/\.(\d{2,4})\.jpg$/i, '.full.jpg') : u;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  const mapItem = (p, cat) => {
    const name = (p.product_name || '').trim();
    if (!name || name.length < 3) return null;
    const images = [...new Set(
      [p.image_front_url, p.image_packaging_url, p.image_ingredients_url, p.image_nutrition_url]
        .filter(Boolean).map(hiRes))].slice(0, 5);
    return {
      name: name.slice(0, 120),
      brand: ((p.brands || '').split(',')[0] || '').trim().slice(0, 60),
      category: cat, size: (p.quantity || '').trim().slice(0, 30),
      barcode: p.code || undefined, imageUrl: images[0] || undefined, images,
    };
  };

  const upload = async (items) => {
    const r = await fetch(`${SVC}/products/catalog/admin/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY },
      body: JSON.stringify({ items }),
    });
    if (!r.ok) throw new Error('upload HTTP ' + r.status + ' — check ADMIN_KEY');
    return r.json();
  };
  const uploadAll = async (items) => {       // 60/chunk (server body limit)
    let n = 0, tot = null;
    for (let i = 0; i < items.length; i += 60) {
      try { const res = await upload(items.slice(i, i + 60)); n += res.imported; tot = res.total; }
      catch (e) { console.error('  upload failed:', e.message); }
    }
    return { n, tot };
  };

  // ── hidden frame reader (real navigation; carries your session) ──────────
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;left:-9999px;width:800px;height:600px';
  document.body.appendChild(frame);

  const readFrame = (url) => new Promise((resolve, reject) => {
    let done = false;
    const to = setTimeout(() => { if (!done) { done = true; reject(new Error('frame timeout')); } }, 25000);
    frame.onload = () => {
      if (done) return;
      try {
        const txt = frame.contentDocument.body.innerText || '';
        if (!txt.trim().startsWith('{')) throw new Error('not JSON (login/redirect?)');
        const d = JSON.parse(txt);
        done = true; clearTimeout(to); resolve(d);
      } catch (e) { done = true; clearTimeout(to); reject(e); }
    };
    frame.src = url;
  });

  // fallback: real popup tab (needs "allow popups" once)
  const readTab = (url) => new Promise((resolve, reject) => {
    const w = window.open(url, '_blank');
    if (!w) return reject(new Error('popup blocked — allow pop-ups for this site'));
    const t0 = Date.now();
    const iv = setInterval(() => {
      let txt = null;
      try { txt = w.document?.body?.innerText; } catch {}
      if (txt && txt.trim().startsWith('{')) {
        clearInterval(iv); try { const d = JSON.parse(txt); w.close(); resolve(d); } catch (e) { try { w.close(); } catch {} reject(e); }
      } else if (w.closed || Date.now() - t0 > 30000) { clearInterval(iv); try { w.close(); } catch {} reject(new Error('tab read timeout')); }
    }, 500);
  });

  // pick whichever method works (test once)
  let read = readFrame, method = 'hidden frame';
  const testUrl = `/facets/categories/${CATS[0][0]}/1.json?fields=${FIELDS}`;
  try { await readFrame(testUrl); }
  catch (e) {
    console.log(`hidden-frame blocked (${e.message}) — switching to popup tabs (allow pop-ups if Chrome asks)`);
    read = readTab; method = 'popup tabs';
  }
  console.log(`▶ ${location.host}: ${CATS.length} categories via ${method}. Keep this tab open.`);

  const pageUrl = (id, p) => `/facets/categories/${id}/${p}.json?fields=${FIELDS}`;
  let grand = 0;

  for (const [id, cat] of CATS) {
    let page = 1, catNew = 0, empties = 0;
    while (true) {
      let data;
      try { data = await read(pageUrl(id, page)); }
      catch (e) { console.warn(`  ${id} p${page}: ${e.message} — skip page`); page++; if (page > 200) break; continue; }

      const prods = data.products || [];
      if (!prods.length) break;              // reached the end of the category
      const items = prods.map(p => mapItem(p, cat)).filter(Boolean);
      const { n, tot } = await uploadAll(items);
      catNew += n; grand += n;
      console.log(`  ${id} p${page}: +${n}${tot ? `  (DB total: ${tot})` : ''}`);

      empties = n === 0 ? empties + 1 : 0;
      if (empties >= 3) { console.log(`    (already imported — fast-forwarding past ${id})`); break; }

      page++;
      await wait(PAGE_DELAY_MS);
    }
    console.log(`✔ ${id}: +${catNew} new`);
  }

  frame.remove();
  console.log(`\n✅ DONE on ${location.host} — ${grand} new products.`
    + (isBeauty ? '\nAll sites done! Run  node import-catalog.js --enrich  for descriptions.'
                : '\nNext: open https://in.openbeautyfacts.org and paste this again.'));
})();
