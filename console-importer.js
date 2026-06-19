/**
 * Instant Kirana — SIGNED-IN console importer.
 *
 * Runs INSIDE openfoodfacts.org, so every request uses your logged-in
 * session (full trust, no bot-blocking, no CORS) and uploads straight to
 * your product service.
 *
 * HOW TO USE (2 minutes):
 *  1. In Chrome/Edge (signed in to Open Food Facts), open:
 *        https://in.openfoodfacts.org
 *  2. Press F12 → Console tab.
 *  3. Set your admin key on the first line below, then copy THIS WHOLE FILE
 *     and paste it into the console → press Enter.
 *  4. Watch it run. Re-paste any time to resume — duplicates are skipped.
 *  5. For soaps/shampoo/toothpaste, repeat the same steps on:
 *        https://in.openbeautyfacts.org
 *     (the script auto-detects which site it is on and imports the right
 *     categories)
 *
 * NOTE: if the console says "paste blocked", type  allow pasting  first.
 */
(async () => {
  // ──────────────────── EDIT THESE TWO LINES ────────────────────
  const ADMIN_KEY = 'PASTE-YOUR-ADMIN-KEY-HERE';
  const PAGES_PER_CATEGORY = 50;                 // 100 products per page
  // ───────────────────────────────────────────────────────────────
  const SVC = 'https://instant-kirana-product-service.vercel.app';

  const FOOD_CATS = [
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
    // ── Round 2: new categories ──
    ['indian-snacks','Snacks'],['crisps','Snacks'],['namkeens','Snacks'],
    ['yogurts','Dairy'],['cheeses','Dairy'],['butters','Dairy'],
    ['honeys','Grocery'],['dried-fruits','Grocery'],['nuts','Grocery'],
    ['pastas','Grocery'],['chutneys','Grocery'],['vinegars','Grocery'],
    ['energy-drinks','Beverages'],['syrups','Beverages'],
    ['chewing-gum','Snacks'],['cakes','Bakery'],
  ];
  const BEAUTY_CATS = [
    ['soaps','Personal Care'],['shampoos','Personal Care'],
    ['toothpastes','Personal Care'],['hair-oils','Personal Care'],
    ['creams','Personal Care'],['deodorants','Personal Care'],
    ['talcum-powders','Personal Care'],
  ];
  // Top Indian BRAND pages — same endpoints, organised by brand instead of
  // category. Great for photos: attaches images to existing items too.
  const FOOD_BRANDS = [
    ['amul','Dairy'],['mother-dairy','Dairy'],['britannia','Snacks'],['parle','Snacks'],
    ['haldiram-s','Snacks'],['bikaji','Snacks'],['balaji','Snacks'],['nestle','Grocery'],
    ['cadbury','Snacks'],['lay-s','Snacks'],['kurkure','Snacks'],['bingo','Snacks'],
    ['maggi','Grocery'],['mdh','Spices'],['everest','Spices'],['catch','Spices'],
    ['tata','Grocery'],['fortune','Oil'],['saffola','Oil'],['patanjali','Grocery'],
    ['dabur','Grocery'],['itc','Grocery'],['aashirvaad','Grocery'],['sunfeast','Snacks'],
    ['coca-cola','Beverages'],['pepsico','Beverages'],['parle-agro','Beverages'],
    ['amul-ice-cream','Ice Cream'],['kwality-wall-s','Ice Cream'],['vadilal','Ice Cream'],
    ['priyagold','Snacks'],['anmol','Snacks'],['unibic','Snacks'],['kissan','Grocery'],
    ['mtr','Grocery'],['gits','Grocery'],['india-gate','Grocery'],['daawat','Grocery'],
  ];
  const BEAUTY_BRANDS = [
    ['colgate','Personal Care'],['dettol','Personal Care'],['lux','Personal Care'],
    ['dove','Personal Care'],['lifebuoy','Personal Care'],['santoor','Personal Care'],
    ['godrej','Personal Care'],['himalaya','Personal Care'],['nivea','Personal Care'],
    ['ponds','Personal Care'],['vaseline','Personal Care'],['parachute','Personal Care'],
  ];

  const isBeauty = location.host.includes('beauty');
  // categories first, then brand pages (kind: 'brand')
  const CATS = (isBeauty ? BEAUTY_CATS : FOOD_CATS).map(([id, cat]) => [id, cat, 'category'])
    .concat((isBeauty ? BEAUTY_BRANDS : FOOD_BRANDS).map(([id, cat]) => [id, cat, 'brand']));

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
      category: cat,
      size: (p.quantity || '').trim().slice(0, 30),
      barcode: p.code || undefined,
      imageUrl: images[0] || undefined,
      images,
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

  if (ADMIN_KEY.startsWith('PASTE')) {
    console.error('✗ Edit ADMIN_KEY at the top of the script first!');
    return;
  }

  console.log(`▶ ${location.host}: ${CATS.length} categories — PARALLEL mode (whole category in one go)`);
  console.log('ℹ IMPORTANT: when Chrome shows the "popups blocked" icon in the address bar,');
  console.log('  click it → "Always allow" — blocked pages are read through real tabs.');
  let totalNew = 0;

  /** Read a JSON url through a REAL TAB (always passes the bot-check):
   *  open → wait for the JSON text to appear → parse → close the tab. */
  const readViaTab = (url) => new Promise((resolve, reject) => {
    const w = window.open(url, '_blank');
    if (!w) return reject(new Error('popup blocked — click the address-bar icon and Allow'));
    const t0 = Date.now();
    const timer = setInterval(() => {
      let txt = null;
      try { txt = w.document?.body?.innerText || null; } catch { /* still loading */ }
      if (txt && txt.trim().startsWith('{')) {
        clearInterval(timer);
        try { const d = JSON.parse(txt); w.close(); resolve(d); }
        catch (e) { try { w.close(); } catch {} reject(e); }
      } else if (w.closed || Date.now() - t0 > 30000) {
        clearInterval(timer);
        try { w.close(); } catch {}
        reject(new Error('tab read timeout'));
      }
    }, 500);
  });

  /** Fast path = fetch; blocked pages automatically fall back to a tab. */
  const getPage = async (url) => {
    try {
      const r = await fetch(url, { credentials: 'include' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch {
      return await readViaTab(url);
    }
  };

  /** Run jobs with limited parallelism (don't nuke the browser with 50 tabs). */
  const pool = async (jobs, n) => {
    const out = new Array(jobs.length); let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => {
      while (i < jobs.length) {
        const k = i++;
        try { out[k] = await jobs[k](); } catch (e) { out[k] = { __err: e.message }; }
      }
    }));
    return out;
  };

  const pageUrl = (id, p, kind = 'category') => `/${kind}/${id}/${p}.json?page_size=100&fields=${FIELDS}`;
  const WAVE = 5; // download 5 pages → upload → next 5 (progress saves as we go)

  /** Upload mapped items in 60-product chunks (server size limit). */
  const uploadAll = async (items) => {
    let n = 0, dbTotal = null;
    for (let i = 0; i < items.length; i += 60) {
      try {
        const res = await upload(items.slice(i, i + 60));
        n += res.imported; dbTotal = res.total;
      } catch (e) { console.error('    upload failed:', e.message); }
    }
    return { n, dbTotal };
  };

  for (const [id, cat, kind = 'category'] of CATS) {
    // First page tells us how many pages the category really has
    let first;
    try { first = await getPage(pageUrl(id, 1, kind)); }
    catch (e) { console.warn(`  ${kind} ${id}: p1 failed (${e.message}) — skipping`); continue; }
    const maxPage = Math.min(
      PAGES_PER_CATEGORY,
      Math.max(1, Math.ceil((first.count ?? 100) / (first.page_size || 100))),
    );
    console.log(`  ${id}: ${first.count ?? '?'} products, ${maxPage} pages — waves of ${WAVE}…`);

    let catNew = 0, failedPages = 0;

    // Wave 0: page 1 we already have
    {
      const items = (first.products || []).map(p => mapItem(p, cat)).filter(Boolean);
      const { n } = await uploadAll(items);
      catNew += n; totalNew += n;
    }

    // Following waves: 5 pages in parallel → upload → next 5.
    // Two waves in a row with ZERO new products = category already imported
    // on a previous run → skip straight to the next category.
    let emptyWaves = catNew === 0 ? 1 : 0;
    for (let start = 2; start <= maxPage; start += WAVE) {
      const end = Math.min(start + WAVE - 1, maxPage);
      const jobs = [];
      for (let p = start; p <= end; p++) jobs.push(() => getPage(pageUrl(id, p, kind)));
      // 3 concurrent (not 5) — the food site's rate-limiter is strict
      const pages = await pool(jobs, 3);
      const waveFails = pages.filter(d => d?.__err).length;
      failedPages += waveFails;

      const items = pages.flatMap(d => (d?.products || [])).map(p => mapItem(p, cat)).filter(Boolean);
      const { n, dbTotal } = await uploadAll(items);
      catNew += n; totalNew += n;
      console.log(`    p${start}-${end}: +${n} new${dbTotal ? `  (DB total: ${dbTotal})` : ''}`);

      emptyWaves = (n === 0 && !waveFails) ? emptyWaves + 1 : 0;
      if (emptyWaves >= 2) {
        console.log(`    (already imported earlier — skipping rest of ${id})`);
        break;
      }
      // If pages failed, cool down — the rate limiter resets after ~a minute
      await wait(waveFails ? 45000 : 3000);
    }

    console.log(`✔ ${id}: +${catNew} new${failedPages ? ` (${failedPages} pages failed — re-run fills them)` : ''}`);
    await wait(1500);
  }

  console.log(`\n✅ DONE on ${location.host} — ${totalNew} new products.`
    + `\nNext: ${location.host.includes('beauty')
        ? 'all done! Now run  node import-catalog.js --enrich  on your PC for descriptions.'
        : 'repeat on https://in.openbeautyfacts.org for soaps/shampoo, then run  node import-catalog.js --enrich'}`);
})();
