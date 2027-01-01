const PRODUCTS = ['vip','vip-plus','ender','box','starter','coins','coins-2500','coins-6000'];
const text = (t, status = 200) => new Response(t, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, nick TEXT COLLATE NOCASE, product TEXT, created INTEGER, done INTEGER DEFAULT 0)').run();

    if (url.pathname === '/api/order' && req.method === 'POST') {
      const body = await req.json().catch(() => null);
      const nick = body?.nick;
      if (typeof nick !== 'string' || !/^[A-Za-z0-9_]{3,16}$/.test(nick) || !Array.isArray(body.items)) return text('Nieprawidłowe zamówienie.', 400);
      const items = [...new Set(body.items)].filter((p) => PRODUCTS.includes(p));
      const now = Date.now();
      let added = 0;
      for (const p of items) {
        // Limit: jeden odbiór produktu na nick w ciągu 24 godzin
        const r = await env.DB.prepare('INSERT INTO orders (nick, product, created) SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM orders WHERE nick = ?1 AND product = ?2 AND created > ?4)').bind(nick, p, now, now - 86400000).run();
        added += r.meta.changes;
      }
      return text(added ? `Przyjęto ${added} produkt(y). Wejdź na serwer jako ${nick}.` : 'Nic nie dodano: ten produkt możesz odebrać raz na 24 godziny.');
    }

    if (!env.PLUGIN_TOKEN || req.headers.get('authorization') !== `Bearer ${env.PLUGIN_TOKEN}`) return text('Brak dostępu', 401);
    if (url.pathname === '/api/pending') {
      const nicks = (url.searchParams.get('online') || '').split(',').slice(0, 90).filter(Boolean);
      if (!nicks.length) return text('');
      const { results } = await env.DB.prepare(`SELECT id, nick, product FROM orders WHERE done = 0 AND nick IN (${nicks.map(() => '?').join(',')}) LIMIT 20`).bind(...nicks).all();
      return text(results.map((o) => `${o.id}|${o.nick}|${o.product}`).join('\n'));
    }
    if (url.pathname === '/api/claim' && req.method === 'POST') {
      const r = await env.DB.prepare('UPDATE orders SET done = 1 WHERE id = ? AND done = 0').bind(Number(url.searchParams.get('id'))).run();
      return r.meta.changes ? text('OK') : text('Już wydane', 409);
    }
    return text('Nie znaleziono', 404);
  },
};
