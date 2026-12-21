const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const peso = n => '$' + Math.round(n).toLocaleString('es-MX');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= datos ================= */

const MENU = [
  { id: 'bigote', name: 'El Bigote', price: 265, veg: false, desc: 'Pepperoni en serio, mozzarella y miel de chile de árbol. Se come de las puntas hacia adentro.', tops: ['pepperoni', 'pepperoni', 'mozzarella'], base: 'roja',
    shape: [[100, 20], [125, 6], [154, 10], [174, 28], [198, 16], [196, 48], [168, 72], [130, 74], [100, 62], [70, 74], [32, 72], [4, 48], [2, 16], [26, 28], [46, 10], [75, 6]] },
  { id: 'calcetin', name: 'El Calcetín', price: 240, veg: true, desc: 'Esquites, crema, queso Cotija y jalapeño. Siempre sale uno solo, nunca el par.', tops: ['elote', 'jalapeno', 'elote', 'mozzarella'], base: 'blanca',
    shape: [[18, 4], [42, 2], [64, 6], [64, 40], [72, 58], [102, 64], [122, 82], [112, 106], [80, 112], [44, 110], [20, 94], [14, 60], [15, 28]] },
  { id: 'frijol', name: 'El Frijol', price: 235, veg: false, desc: 'Frijol negro, chorizo rojo, cebolla morada y queso Oaxaca.', tops: ['chorizo', 'frijol', 'cebolla'], base: 'roja',
    shape: [[30, 10], [70, 2], [110, 12], [136, 42], [132, 80], [106, 94], [84, 82], [66, 66], [44, 72], [16, 66], [4, 40]] },
  { id: 'nube', name: 'La Nube', price: 245, veg: true, desc: 'Base blanca, champiñón asado, mozzarella y mucho ajo.', tops: ['champi', 'mozzarella', 'champi'], base: 'blanca',
    shape: [[34, 90], [8, 78], [8, 52], [30, 42], [38, 16], [66, 6], [90, 18], [98, 34], [122, 32], [140, 52], [134, 80], [110, 90], [72, 86]] },
  { id: 'hueso', name: 'El Hueso', price: 280, veg: false, desc: 'Mortadela, albahaca y mozzarella. No, no es para el perro.', tops: ['mortadela', 'albahaca', 'mozzarella'], base: 'blanca',
    shape: [[48, 26], [44, 6], [22, 0], [4, 14], [9, 42], [4, 70], [20, 90], [44, 84], [50, 68], [80, 66], [110, 68], [116, 84], [140, 90], [156, 70], [151, 42], [156, 14], [138, 0], [116, 6], [112, 26], [80, 28]] },
  { id: 'gota', name: 'La Gota', price: 255, veg: false, desc: 'Pastor de trompo, piña asada y cebolla. La discusión de la piña se tiene afuera.', tops: ['pastor', 'pina', 'cebolla'], base: 'roja',
    shape: [[54, 0], [66, 26], [90, 54], [98, 86], [78, 112], [48, 118], [18, 106], [6, 78], [18, 48], [38, 24]] },
  { id: 'nopal', name: 'El Nopal', price: 230, veg: true, desc: 'Nopal a la brasa, jitomate, cebolla morada y mole poblano en lugar de salsa.', tops: ['nopal', 'jitomate', 'cebolla'], base: 'mole',
    shape: [[52, 124], [26, 112], [20, 84], [4, 64], [-4, 36], [12, 14], [36, 20], [48, 42], [56, 22], [74, 2], [98, 6], [106, 32], [94, 60], [92, 88], [80, 114]] },
  { id: 'isla', name: 'La Isla', price: 215, veg: true, desc: 'La margarita de toda la vida, con península: jitomate, albahaca y mozzarella fresca.', tops: ['mozzarella', 'albahaca', 'jitomate'], base: 'roja',
    shape: [[8, 42], [26, 14], [54, 20], [74, 2], [104, 8], [114, 32], [142, 40], [136, 66], [108, 68], [98, 94], [68, 88], [40, 102], [14, 82], [18, 60]] }
];

const TOPS = [
  ['pepperoni', 'Pepperoni'], ['albahaca', 'Albahaca'], ['mozzarella', 'Mozzarella'], ['aceituna', 'Aceituna'],
  ['champi', 'Champiñón'], ['pina', 'Piña'], ['cebolla', 'Cebolla morada'], ['jitomate', 'Jitomate'],
  ['jalapeno', 'Jalapeño'], ['elote', 'Elote'], ['mortadela', 'Mortadela'], ['pastor', 'Pastor']
];
const TOP_NAME = Object.fromEntries(TOPS);
const BASE_PRICE = 150, TOP_PRICE = 22;

/* ================= la masa ================= */

const N = 44;
const rest = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });

// Coordenadas de valor medio: cada ingrediente queda amarrado a toda la orilla.
function bind([x, y]) {
  const d = rest.map(p => [p[0] - x, p[1] - y]), len = d.map(v => Math.hypot(...v));
  const tan = d.map((v, i) => {
    const w = d[(i + 1) % N];
    return Math.tan(Math.atan2(v[0] * w[1] - v[1] * w[0], v[0] * w[0] + v[1] * w[1]) / 2);
  });
  const w = len.map((l, i) => (tan[(i + N - 1) % N] + tan[i]) / l), sum = w.reduce((a, b) => a + b);
  return w.map(v => v / sum);
}

const dough = {
  p: rest.map(q => [...q]), v: rest.map(() => [0, 0]), home: rest.map(q => [...q]),
  tops: ['pepperoni', 'mozzarella', 'albahaca', 'aceituna'], base: 'roja', grab: null, views: [], raf: 0, score: 0
};
const spots = (() => {
  const r = Pizza.rng(21);
  return Pizza.scatter(rest, .27, .235, r).map(q => ({ w: bind(q), a: r() * 6.28, s: .115 + r() * .03 }));
})();

function randomShape(amount = 1) {
  const f = [2, 3, 4, 5].map(k => [k, (Math.random() * .22 / Math.sqrt(k - 1)) * amount, Math.random() * 6.28]);
  return rest.map(([x, y], i) => {
    const a = i / N * Math.PI * 2, r = clamp(1 + f.reduce((s, [k, m, o]) => s + m * Math.cos(k * a + o), 0), .55, 1.45);
    return [x * r, y * r];
  });
}
// Forma inicial fija: chueca, pero con cariño.
const firstShape = rest.map(([x, y], i) => {
  const a = i / N * Math.PI * 2, r = 1 + .1 * Math.cos(2 * a + .9) + .07 * Math.cos(3 * a - .6) + .035 * Math.cos(5 * a + 2);
  return [x * r, y * r];
});

function settle(shape) { // centra y limita la forma para que siga siendo pizza
  const cx = shape.reduce((s, q) => s + q[0], 0) / N, cy = shape.reduce((s, q) => s + q[1], 0) / N;
  return shape.map(([x, y]) => {
    x -= cx; y -= cy; const r = Math.hypot(x, y) || 1, k = clamp(r, .5, 1.5) / r;
    return [x * k, y * k];
  });
}

function measure(shape) {
  const r = shape.map(q => Math.hypot(...q)), m = r.reduce((a, b) => a + b) / N;
  const sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / N) / m;
  return clamp(Math.round(sd / .27 * 100), 0, 100);
}
const discount = s => Math.round(s * .15);
const VERDICTS = [[6, 'Sospechosamente redonda'], [28, 'Apenas ladeada'], [52, 'Ya agarró carácter'], [78, 'Chueca con orgullo'], [101, 'Obra maestra']];

function report() {
  const s = dough.score = measure(dough.home);
  $$('[data-score]').forEach(e => e.textContent = s + '%');
  $$('[data-off]').forEach(e => e.textContent = discount(s) + '%');
  $$('[data-verdict]').forEach(e => e.textContent = VERDICTS.find(v => s < v[0])[1]);
  $$('[data-bar]').forEach(e => e.style.width = s + '%');
  document.documentElement.style.setProperty('--k', (.15 + s / 100 * 1.6).toFixed(2)); // tuerce todo el sitio
  total();
}

function target(i) {
  const h = dough.home[i], g = dough.grab;
  return g ? [h[0] + g.dx * g.w[i], h[1] + g.dy * g.w[i]] : h;
}
function step() {
  let energy = 0;
  for (let i = 0; i < N; i++) {
    const t = target(i), p = dough.p[i], v = dough.v[i], k = dough.grab ? .34 : .13, d = dough.grab ? .55 : .87;
    for (let j = 0; j < 2; j++) { v[j] = (v[j] + (t[j] - p[j]) * k) * d; p[j] += v[j]; energy += Math.abs(v[j]) + Math.abs(t[j] - p[j]); }
  }
  dough.views.forEach(v => v.paint());
  dough.raf = energy > .004 || dough.grab ? requestAnimationFrame(step) : 0;
}
function wake() {
  if (calm && !dough.grab) { dough.p = dough.home.map(q => [...q]); dough.v.forEach(v => v.fill(0)); }
  if (!dough.raf) dough.raf = requestAnimationFrame(step);
}
function reshape(shape) { dough.home = settle(shape); report(); wake(); }

function addView(canvas, host, slot) {
  const view = {
    visible: true,
    place() {
      const c = canvas.getBoundingClientRect(), s = slot.getBoundingClientRect();
      return { x: s.left - c.left + s.width / 2, y: s.top - c.top + s.height / 2, u: Math.min(s.width, s.height) / 2 * .8, c };
    },
    paint() {
      if (!view.visible) return;
      const { x, y, u } = view.place(), { ctx } = Pizza.fit(canvas);
      const pts = dough.p.map(q => [x + q[0] * u, y + q[1] * u]);
      const tops = dough.tops.length ? spots.map((s, i) => {
        let tx = 0, ty = 0; s.w.forEach((w, j) => { tx += w * pts[j][0]; ty += w * pts[j][1]; });
        return { t: dough.tops[i % dough.tops.length], x: tx, y: ty, a: s.a, s: s.s * u };
      }) : [];
      Pizza.render(ctx, pts, tops, { u, base: dough.base });
    },
    at(e) { const { x, y, u, c } = view.place(); return [(e.clientX - c.left - x) / u, (e.clientY - c.top - y) / u]; },
    hit(e, touch) {
      const [x, y] = view.at(e), poly = Pizza.densify(dough.p, 2), inn = Pizza.inside(poly, x, y), d = Pizza.edgeDistance(poly, x, y);
      return touch ? d < (inn ? .42 : .14) : inn || d < .08; // en touch sólo la orilla: el centro deja hacer scroll
    }
  };
  const ui = e => e.target.closest('a,button,input,label');
  host.addEventListener('touchstart', e => { if (!ui(e) && e.touches.length === 1 && view.hit(e.touches[0], true)) e.preventDefault(); }, { passive: false });
  host.addEventListener('pointerdown', e => {
    if (e.button || ui(e) || !view.hit(e, e.pointerType === 'touch')) return;
    if (e.pointerType !== 'touch') e.preventDefault();
    const from = view.at(e);
    dough.grab = { id: e.pointerId, from, dx: 0, dy: 0, w: dough.p.map(q => Math.exp(-((q[0] - from[0]) ** 2 + (q[1] - from[1]) ** 2) / .42)) };
    const peak = Math.max(...dough.grab.w); dough.grab.w = dough.grab.w.map(w => w / peak);
    host.setPointerCapture(e.pointerId); host.classList.add('grabbing'); wake();
  });
  host.addEventListener('pointermove', e => {
    const g = dough.grab;
    if (!g) { if (e.pointerType === 'mouse') host.classList.toggle('can-grab', !ui(e) && view.hit(e)); return; }
    if (g.id !== e.pointerId) return;
    const [x, y] = view.at(e), dx = x - g.from[0], dy = y - g.from[1], l = Math.hypot(dx, dy) || 1, m = 1.1 * Math.tanh(l / 1.1) / l;
    g.dx = dx * m; g.dy = dy * m;
  });
  const drop = e => {
    if (!dough.grab || dough.grab.id !== e.pointerId) return;
    const g = dough.grab, kept = dough.home.map((h, i) => [h[0] + g.dx * g.w[i] * .7, h[1] + g.dy * g.w[i] * .7]);
    dough.grab = null; host.classList.remove('grabbing'); reshape(kept);
  };
  host.addEventListener('pointerup', drop); host.addEventListener('pointercancel', drop);
  new IntersectionObserver(([en]) => { view.visible = en.isIntersecting; view.paint(); }).observe(canvas);
  new ResizeObserver(() => view.paint()).observe(canvas);
  dough.views.push(view);
}

/* ================= títulos chuecos ================= */

$$('[data-chueco]').forEach((el, n) => {
  const text = el.textContent.trim(), r = Pizza.rng(n * 31 + 5);
  const wrap = document.createElement('span'); wrap.setAttribute('aria-hidden', 'true');
  text.split(/\s+/).forEach((word, i) => {
    if (i) wrap.append(' ');
    const w = document.createElement('span'); w.className = 'w';
    [...word].forEach(ch => {
      const l = document.createElement('span'); l.className = 'l'; l.textContent = ch;
      l.style.setProperty('--r', (r() * 14 - 7).toFixed(1) + 'deg'); l.style.setProperty('--y', (r() * .1 - .05).toFixed(3) + 'em'); w.append(l);
    });
    wrap.append(w);
  });
  const real = document.createElement('span'); real.className = 'sr'; real.textContent = text;
  el.replaceChildren(real, wrap);
});

/* orillas escurridas entre secciones */
$$('.edge').forEach((svg, n) => {
  const r = Pizza.rng(n * 97 + 11), drip = svg.classList.contains('drip');
  let x = 0, d = 'M0 0H1200V20';
  const pts = []; while (x < 1200) { pts.push(x); x += 55 + r() * 75; } pts.push(1200);
  let y = 20;
  for (let i = pts.length - 2; i >= 0; i--) {
    const ny = drip ? (i % 2 ? 16 + r() * 14 : 40 + r() * 66) : 12 + r() * 40, mid = (pts[i] + pts[i + 1]) / 2;
    d += `C${mid} ${y} ${mid} ${ny} ${pts[i]} ${ny}`; y = ny;
  }
  svg.setAttribute('viewBox', '0 0 1200 110'); svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML = `<path d="${d}V0Z"/>`;
});

/* ================= menú ================= */

const list = $('#pizzas');
list.innerHTML = MENU.map(m => `
  <li class="pz ${m.id}" data-veg="${m.veg}">
    <canvas aria-hidden="true"></canvas>
    <div class="pz-t"><h3>${m.name}</h3><span class="price">${peso(m.price)}</span></div>
    <p>${m.desc}${m.veg ? ' <b>Sin carne.</b>' : ''}</p>
    <button type="button" class="btn" data-add="${m.id}" aria-label="Agregar ${m.name} al pedido">Agregar</button>
  </li>`).join('');
const menuPaint = new ResizeObserver(es => es.forEach(e => { const i = $$('.pz canvas').indexOf(e.target); Pizza.still(e.target, MENU[i].shape, { ...MENU[i], seed: i * 13 + 4 }); }));
$$('.pz canvas').forEach(c => menuPaint.observe(c));
list.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { add(b.dataset.add); said(b, 'Va al horno'); } });
$('#veg').addEventListener('change', e => $$('.pz').forEach(li => li.hidden = e.target.checked && li.dataset.veg === 'false'));

function said(b, text) {
  b.dataset.label ??= b.textContent; b.textContent = text; clearTimeout(b.timer);
  b.timer = setTimeout(() => b.textContent = b.dataset.label, 1400);
}

/* ================= haz la tuya ================= */

$('#tops').innerHTML = TOPS.map(([id, name]) => `
  <label class="top"><input type="checkbox" id="top-${id}" value="${id}" ${dough.tops.includes(id) ? 'checked' : ''}><canvas aria-hidden="true"></canvas><span>${name}</span></label>`).join('');
$$('#tops canvas').forEach((c, i) => Pizza.icon(c, TOPS[i][0]));
$('#tops').addEventListener('change', () => { dough.tops = $$('#tops input:checked').map(i => i.value); total(); wake(); });
$('#bases').addEventListener('change', e => { dough.base = e.target.value; wake(); });
$$('[data-random]').forEach(b => b.addEventListener('click', () => reshape(randomShape(1.15))));
$$('[data-round]').forEach(b => b.addEventListener('click', () => reshape(rest.map(q => [...q]))));

function ownPrice() { return Math.round((BASE_PRICE + dough.tops.length * TOP_PRICE) * (1 - discount(dough.score) / 100)); }
function total() { $('#own-price').textContent = peso(ownPrice()); }

$('#add-own').addEventListener('click', e => {
  cart.push({ key: 'own' + Date.now(), name: 'La Tuya', price: ownPrice(), qty: 1,
    note: `Base ${dough.base}, ${dough.tops.length ? dough.tops.map(t => TOP_NAME[t].toLowerCase()).join(', ') : 'puro queso'}. Chuequez ${dough.score}%.`,
    shape: dough.home.map(q => q.map(v => +v.toFixed(3))), tops: [...dough.tops], base: dough.base });
  save(); said(e.currentTarget, 'Va al horno');
});

/* ================= pedido ================= */

let cart = [];
try { const c = JSON.parse(localStorage.getItem('chueca')); if (Array.isArray(c)) cart = c; } catch { }
const box = $('#pedido');

function add(id) {
  const m = MENU.find(x => x.id === id), row = cart.find(x => x.key === id);
  row ? row.qty++ : cart.push({ key: id, name: m.name, price: m.price, qty: 1 }); save();
}
function save() { try { localStorage.setItem('chueca', JSON.stringify(cart)); } catch { } showCart(); }

function showCart() {
  const count = cart.reduce((s, r) => s + r.qty, 0);
  $('#count').textContent = count; $('#open-cart').setAttribute('aria-label', `Ver pedido, ${count} ${count === 1 ? 'pizza' : 'pizzas'}`);
  $('#rows').replaceChildren(...cart.map(r => {
    const li = document.createElement('li');
    li.innerHTML = '<canvas aria-hidden="true"></canvas><div><b></b><small></small></div><div class="qty"><button type="button" data-d="-1">−</button><span></span><button type="button" data-d="1">+</button></div><span class="sum"></span>';
    $('b', li).textContent = r.name; $('small', li).textContent = r.note || ''; $('.qty span', li).textContent = r.qty; $('.sum', li).textContent = peso(r.price * r.qty);
    $$('button', li).forEach(b => {
      b.setAttribute('aria-label', (b.dataset.d > 0 ? 'Una más de ' : 'Una menos de ') + r.name);
      b.onclick = () => { r.qty += +b.dataset.d; if (r.qty < 1) cart = cart.filter(x => x !== r); save(); };
    });
    return li;
  }));
  $('#empty').hidden = !!cart.length; $('#sum-row').hidden = $('#send').hidden = !cart.length;
  $('#sum').textContent = peso(cart.reduce((s, r) => s + r.price * r.qty, 0));
  if (box.open) thumbs();
}
function thumbs() {
  $$('#rows canvas').forEach((c, i) => {
    const r = cart[i], m = MENU.find(x => x.id === r.key);
    if (m) Pizza.still(c, m.shape, m);
    else if (Array.isArray(r.shape)) Pizza.still(c, r.shape.map(q => [q[0] * 50, q[1] * 50]), { tops: r.tops.length ? r.tops : ['mozzarella'], base: r.base, scale: 50, gap: 20 });
  });
}
$('#open-cart').onclick = () => { $('#done').hidden = true; $('#open').hidden = false; box.showModal(); showCart(); };
$('#close-cart').onclick = () => box.close();
box.addEventListener('click', e => { if (e.target === box) box.close(); });
$('#send').onclick = () => {
  const n = cart.reduce((s, r) => s + r.qty, 0), t = new Date(Date.now() + (18 + n * 4) * 6e4);
  $('#folio').textContent = 'CH-' + String(Math.floor(Math.random() * 900) + 100);
  $('#ready').textContent = t.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  $('#open').hidden = true; $('#done').hidden = false; cart = []; save(); $('#done h2').focus();
};

/* ================= horario en vivo (hora de Guadalajara) ================= */

const HOURS = [['Domingo', 13, 21], ['Lunes'], ['Martes', 13, 22.5], ['Miércoles', 13, 22.5], ['Jueves', 13, 22.5], ['Viernes', 13, 24], ['Sábado', 13, 24]];
const hh = h => h === 24 ? '00:00' : `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
function clock() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' })), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const [, a, b] = HOURS[day], open = a && h >= a && h < b;
  let next = day, k = 0;
  if (!open && !(a && h < a)) do { next = (day + ++k) % 7; } while (!HOURS[next][1]);
  $('#status').textContent = open ? `Abierto ahora, hasta las ${hh(b)}` : `Cerrado ahora. Abrimos ${k === 0 ? 'hoy' : k === 1 ? 'mañana' : 'el ' + HOURS[next][0].toLowerCase()} a las ${hh(HOURS[next][1])}`;
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<div class="${i === day ? 'today' : ''}"><dt>${HOURS[i][0]}</dt><dd>${HOURS[i][1] ? hh(HOURS[i][1]) + ' a ' + hh(HOURS[i][2]) : 'Descansa la masa'}</dd></div>`).join('');
}
clock(); setInterval(clock, 6e4);

/* ================= arranque ================= */

addView($('#hero-canvas'), $('#hero'), $('#hero-slot'));
addView($('#own-canvas'), $('#own'), $('#own'));
showCart();
reshape(firstShape); // nace redonda y se enchueca sola
