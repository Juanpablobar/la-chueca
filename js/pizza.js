/* Dibujo de pizzas: cualquier contorno, cualquier ingrediente, sin imágenes. */
const Pizza = (() => {
  const TAU = Math.PI * 2;

  function rng(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- geometría ---------- */

  // Curva cerrada y suave que pasa por todos los puntos (Catmull-Rom).
  function trace(ctx, p) {
    const n = p.length;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      ctx.bezierCurveTo(
        b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
        c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6,
        c[0], c[1]
      );
    }
    ctx.closePath();
  }

  function densify(p, steps = 6) {
    const n = p.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    return out;
  }

  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[i], [bx, by] = p[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
    }
    return hit;
  }

  function edgeDistance(p, x, y) {
    let best = Infinity;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[j], dx = p[i][0] - ax, dy = p[i][1] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return best;
  }

  function bounds(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }

  // Reparte puntos dentro de un contorno sin que se encimen.
  function scatter(p, margin, gap, rand, max = 90) {
    const b = bounds(p), out = [];
    for (let i = 0; i < 2600 && out.length < max; i++) {
      const x = b.x + rand() * b.w, y = b.y + rand() * b.h;
      if (!inside(p, x, y) || edgeDistance(p, x, y) < margin) continue;
      if (out.every(q => Math.hypot(q[0] - x, q[1] - y) > gap)) out.push([x, y]);
    }
    return out;
  }

  /* ---------- ingredientes: s es el radio aproximado ---------- */

  const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const oval = (c, x, y, a, b, rot, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill(); };
  const line = (c, w, col, fn) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); fn(); c.stroke(); };

  const draw = {
    pepperoni(c, s) {
      disc(c, 0, 0, s, '#a81817');
      disc(c, -s * .05, -s * .06, s * .88, '#d63324');
      [[-.4, -.3, .13], [.25, -.45, .1], [.4, .2, .14], [-.15, .42, .11], [0, 0, .09]]
        .forEach(([x, y, r]) => disc(c, x * s, y * s, r * s, '#f0715a'));
    },
    albahaca(c, s) {
      const leaf = (col, k) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(-s * 1.15 * k, 0);
        c.bezierCurveTo(-s * .5, -s * .85 * k, s * .6, -s * .7 * k, s * 1.2 * k, 0);
        c.bezierCurveTo(s * .6, s * .7 * k, -s * .5, s * .85 * k, -s * 1.15 * k, 0); c.fill();
      };
      leaf('#1f6b34', 1);
      c.save(); c.beginPath(); c.rect(-s * 2, -s * 2, s * 4, s * 2); c.clip(); leaf('#3f9a48', .95); c.restore();
      line(c, s * .09, '#a5d487', () => { c.moveTo(-s, 0); c.lineTo(s, 0); });
    },
    mozzarella(c, s) {
      const blob = (k, col) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(-s * k, 0);
        c.bezierCurveTo(-s * k, -s * .9 * k, s * .2, -s * 1.1 * k, s * .8 * k, -s * .5 * k);
        c.bezierCurveTo(s * 1.4 * k, 0, s * .8 * k, s * k, 0, s * .85 * k);
        c.bezierCurveTo(-s * .7 * k, s * .8 * k, -s * k, s * .6 * k, -s * k, 0); c.fill();
      };
      blob(1.12, '#f1d9a0'); blob(.98, '#fffaf0');
      oval(c, s * .3, s * .3, s * .3, s * .18, .4, '#f6e6c4');
    },
    aceituna(c, s) {
      disc(c, 0, 0, s * .68, '#2a1a2e'); disc(c, -s * .05, -s * .05, s * .56, '#4b3150'); disc(c, 0, 0, s * .27, '#e79a3c');
    },
    champi(c, s) {
      c.fillStyle = '#8b6446'; c.beginPath(); c.arc(0, -s * .1, s, Math.PI, 0);
      c.quadraticCurveTo(s * .9, s * .35, s * .32, s * .16); c.lineTo(s * .36, s * .9); c.quadraticCurveTo(0, s * 1.1, -s * .36, s * .9);
      c.lineTo(-s * .32, s * .16); c.quadraticCurveTo(-s * .9, s * .35, -s, -s * .1); c.fill();
      c.fillStyle = '#f3e3cd'; c.beginPath(); c.arc(0, -s * .1, s * .84, Math.PI, 0);
      c.quadraticCurveTo(s * .6, s * .15, s * .2, 0); c.lineTo(s * .23, s * .82); c.lineTo(-s * .23, s * .82); c.lineTo(-s * .2, 0);
      c.quadraticCurveTo(-s * .6, s * .15, -s * .84, -s * .1); c.fill();
      line(c, s * .1, '#c39f7c', () => { c.arc(0, -s * .02, s * .42, Math.PI * 1.08, -.25); });
    },
    pina(c, s) {
      c.fillStyle = '#d9930f'; c.beginPath(); c.moveTo(-s, -s * .55); c.quadraticCurveTo(0, -s * 1.1, s, -s * .55); c.lineTo(s * .45, s * .85); c.lineTo(-s * .45, s * .85); c.fill();
      c.fillStyle = '#ffd83d'; c.beginPath(); c.moveTo(-s * .85, -s * .55); c.quadraticCurveTo(0, -s, s * .85, -s * .55); c.lineTo(s * .36, s * .68); c.lineTo(-s * .36, s * .68); c.fill();
      line(c, s * .09, '#eeb01f', () => { [-.4, 0, .4].forEach(k => { c.moveTo(k * s * 1.2, -s * .5); c.lineTo(k * s * .5, s * .5); }); });
    },
    cebolla(c, s) {
      [[1, '#8e2a68'], [.7, '#c65a99'], [.42, '#8e2a68']].forEach(([k, col]) =>
        line(c, s * .15, col, () => c.arc(0, s * .3, s * k, Math.PI * 1.08, Math.PI * 1.92)));
    },
    jitomate(c, s) {
      disc(c, 0, 0, s * .92, '#b5170f'); disc(c, 0, 0, s * .78, '#ef4a35');
      [0, 1, 2].forEach(i => {
        const a = i * TAU / 3 + .4, x = Math.cos(a) * s * .4, y = Math.sin(a) * s * .4;
        oval(c, x, y, s * .27, s * .2, a + 1.57, '#ff9a6e'); oval(c, x, y, s * .08, s * .05, a, '#ffe3a1');
      });
    },
    jalapeno(c, s) {
      disc(c, 0, 0, s * .82, '#2f7a2c'); disc(c, 0, 0, s * .66, '#b9dc74');
      [0, 1, 2].forEach(i => { const a = i * TAU / 3; oval(c, Math.cos(a) * s * .32, Math.sin(a) * s * .32, s * .22, s * .16, a + 1.57, '#7fb544'); });
      disc(c, 0, 0, s * .1, '#fdf6c8');
    },
    elote(c, s) {
      [[-.55, -.2], [.1, -.55], [.6, .05], [-.1, .2], [-.5, .62], [.4, .68]].forEach(([x, y], i) => {
        oval(c, x * s, y * s, s * .32, s * .25, i, '#dd9a10'); oval(c, x * s - s * .03, y * s - s * .04, s * .25, s * .19, i, '#ffdf57');
      });
    },
    mortadela(c, s) {
      c.fillStyle = '#e07f97'; c.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = s * (1.22 + .13 * Math.sin(a * 7)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.fill(); disc(c, -s * .04, -s * .04, s * 1.04, '#ffb7c8');
      [[-.5, -.2, .15], [.2, -.55, .12], [.5, .2, .16], [-.1, .45, .13], [.02, -.05, .1]].forEach(([x, y, r]) => disc(c, x * s, y * s, r * s, '#fff0ee'));
      [[-.2, -.6], [.6, -.25], [-.55, .35]].forEach(([x, y]) => oval(c, x * s, y * s, s * .13, s * .09, 1, '#7da044'));
    },
    chorizo(c, s) {
      [[-.45, -.25, .42], [.35, -.4, .34], [.4, .35, .44], [-.25, .5, .32]].forEach(([x, y, r]) => {
        disc(c, x * s, y * s, r * s, '#7c1d10'); disc(c, x * s - s * .04, y * s - s * .06, r * s * .76, '#b8391d');
      });
    },
    frijol(c, s) {
      [[-.45, -.2, .4], [.4, -.3, -.6], [.05, .5, 1.2]].forEach(([x, y, a]) => {
        oval(c, x * s, y * s, s * .42, s * .26, a, '#241018'); oval(c, x * s - s * .08, y * s - s * .08, s * .16, s * .06, a, '#7a5264');
      });
    },
    nopal(c, s) {
      c.lineCap = 'round';
      line(c, s * .62, '#2c6b33', () => { c.moveTo(-s, s * .15); c.quadraticCurveTo(0, -s * .4, s, s * .15); });
      line(c, s * .38, '#6fae4c', () => { c.moveTo(-s, s * .12); c.quadraticCurveTo(0, -s * .43, s, s * .12); });
    },
    pastor(c, s) {
      const slab = (k, col) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(-s * k, -s * .2 * k); c.lineTo(-s * .3 * k, -s * .65 * k); c.lineTo(s * .9 * k, -s * .4 * k);
        c.lineTo(s * k, s * .3 * k); c.lineTo(s * .1 * k, s * .65 * k); c.lineTo(-s * .8 * k, s * .4 * k); c.fill();
      };
      slab(1.1, '#96290d'); slab(.92, '#dc5a22');
      line(c, s * .12, '#96290d', () => { c.moveTo(-s * .4, 0); c.lineTo(s * .4, -s * .15); c.moveTo(-s * .2, s * .32); c.lineTo(s * .4, s * .18); });
    }
  };

  const SMALL = { aceituna: .72, elote: .7, frijol: .66, chorizo: .72, albahaca: .7, cebolla: .5, jalapeno: .84 }; // tamaño de sombra

  const BASES = {
    roja: { sauce: '#cf2b1a', cheese: '#ffd36b', melt: '#ffe7a3', toast: '#f0a53c' },
    blanca: { sauce: '#fff3da', cheese: '#ffe6a8', melt: '#fff8e6', toast: '#eab25a' },
    mole: { sauce: '#4a1a10', cheese: '#f0b85a', melt: '#ffdf9a', toast: '#c9792b' }
  };

  /* pts: contorno en pixeles · u: tamaño de referencia (radio de una pizza normal) */
  function render(ctx, pts, tops, { u, base = 'roja', seed = 7, shadow = 'rgba(58,10,18,.3)' }) {
    const col = BASES[base], rand = rng(seed), rim = densify(pts, 4), n = rim.length;

    ctx.save(); ctx.translate(u * .07, u * .11); trace(ctx, pts); ctx.fillStyle = shadow; ctx.fill(); ctx.restore();

    ctx.save();
    trace(ctx, pts); ctx.fillStyle = col.cheese; ctx.fill(); ctx.clip();

    // queso derretido
    const b = bounds(pts);
    for (let i = 0; i < 26; i++)
      oval(ctx, b.x + rand() * b.w, b.y + rand() * b.h, u * (.08 + rand() * .14), u * (.05 + rand() * .08), rand() * 3, i % 3 ? col.melt : col.toast);

    // la orilla se dibuja como trazos anidados: funciona con cualquier contorno
    ctx.lineJoin = 'round';
    const ring = (w, c, dx = 0, dy = 0) => {
      ctx.save(); ctx.translate(dx * u, dy * u); trace(ctx, pts); ctx.lineWidth = w * 2 * u; ctx.strokeStyle = c; ctx.stroke(); ctx.restore();
    };
    ring(.225, col.sauce); ring(.175, '#a9571d'); ring(.16, '#dd9040'); ring(.115, '#f3b661', .012, .016); ring(.06, '#ffd48b', .035, .045);
    ring(.03, '#c97a30');

    // burbujas tostadas del horno
    for (let i = 0; i < n; i += 5) {
      const r1 = rand(), r2 = rand(), r3 = rand();
      if (r1 < .38) continue;
      const p = rim[i], q = rim[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      let nx = -(q[1] - p[1]) / len, ny = (q[0] - p[0]) / len;
      const d = u * (.03 + r2 * .09), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      oval(ctx, p[0] + nx * d, p[1] + ny * d, u * (.025 + r3 * .045), u * (.015 + r1 * .025), a, r2 > .5 ? '#7a3512' : '#a9571d');
    }

    for (const t of tops) {
      ctx.save(); ctx.translate(t.x + u * .015, t.y + u * .028); ctx.rotate(t.a);
      ctx.globalAlpha = .28; oval(ctx, 0, 0, t.s * (SMALL[t.t] || .95), t.s * (SMALL[t.t] || .8), 0, '#5a1408'); ctx.restore();
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.a); draw[t.t](ctx, t.s); ctx.restore();
    }
    ctx.restore();
  }

  // Prepara un canvas nítido y devuelve su contexto en pixeles CSS.
  function fit(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  // Pizza estática a partir de una silueta, ajustada al canvas.
  function still(canvas, shape, { tops, base, seed = 3, scale = 38, gap = 16.5 }) {
    const { ctx, w, h } = fit(canvas); if (!w || !h) return;
    const b = bounds(densify(shape)), k = Math.min(w / (b.w + 12), h / (b.h + 14));
    const ox = (w - b.w * k) / 2 - b.x * k - k, oy = (h - b.h * k) / 2 - b.y * k - 2 * k;
    const pts = shape.map(([x, y]) => [x * k + ox, y * k + oy]), u = scale * k, rand = rng(seed);
    const spots = scatter(densify(pts), u * .29, gap * k, rand);
    const list = spots.map(([x, y], i) => ({ t: tops[i % tops.length], x, y, s: u * .16, a: rand() * TAU }));
    render(ctx, pts, list, { u, base, seed });
  }

  function icon(canvas, name) {
    const { ctx, w, h } = fit(canvas);
    ctx.translate(w / 2, h / 2); ctx.rotate(-.25); draw[name](ctx, w * .32);
  }

  return { rng, trace, densify, inside, edgeDistance, scatter, render, fit, still, icon };
})();
