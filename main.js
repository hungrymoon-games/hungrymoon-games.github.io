// Hungry Moon site: starfield, scroll reveals, the Orbit Roll mini demo, screenshot zoom and the contact helpers.
(() => {
  document.documentElement.classList.remove('no-js');
  const PT = document.documentElement.lang.startsWith('pt');
  const T = PT
    ? {
        moves: 'movimentos', par: 'par', reset: 'Recomeçar',
        win: (n) => (n <= 9 ? `Perfeito! ${n} movimentos, igual ao par 👑` : `Chegou! ${n} movimentos. Dá para fazer em 9?`),
        fall: 'Caiu! No jogo, uma queda só volta um movimento.',
        copied: 'E-mail copiado', copyFail: 'Não deu para copiar. Selecione o e-mail e copie.',
      }
    : {
        moves: 'moves', par: 'par', reset: 'Reset',
        win: (n) => (n <= 9 ? `Perfect! ${n} moves, right on par 👑` : `You made it in ${n} moves. Can you do it in 9?`),
        fall: 'Oops! In the game a fall just rewinds one move.',
        copied: 'Email copied', copyFail: "Couldn't copy. Select the email and copy it.",
      };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Starfield ---------- */
  const sky = document.getElementById('stars');
  if (sky) {
    const ctx = sky.getContext('2d');
    let stars = [], w = 0, h = 0, dpr = 1;
    const make = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = sky.width = innerWidth * dpr;
      h = sky.height = innerHeight * dpr;
      const n = Math.round((innerWidth * innerHeight) / 5200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() ** 3 * 1.6 + 0.35) * dpr,
        tw: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.2,
        dr: (0.02 + Math.random() * 0.08) * dpr,
        hue: Math.random() < 0.15 ? 'rgba(185,140,255,' : Math.random() < 0.15 ? 'rgba(150,230,255,' : 'rgba(255,255,255,',
      }));
    };
    let shoot = null, last = performance.now();
    const draw = (now) => {
      const dt = Math.min(now - last, 50) / 1000; last = now;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduced) { s.tw += s.sp * dt; s.y += s.dr * dt * 60; if (s.y > h) s.y = 0; }
        const a = 0.45 + 0.45 * Math.sin(s.tw);
        ctx.fillStyle = s.hue + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) {
        if (!shoot && Math.random() < dt * 0.12) shoot = { x: Math.random() * w * 0.7 + w * 0.3, y: Math.random() * h * 0.3, t: 0 };
        if (shoot) {
          shoot.t += dt;
          const L = 140 * dpr, px = shoot.x - shoot.t * 700 * dpr, py = shoot.y + shoot.t * 260 * dpr;
          const g = ctx.createLinearGradient(px, py, px + L, py - L * 0.37);
          g.addColorStop(0, 'rgba(255,240,220,0.9)'); g.addColorStop(1, 'rgba(255,240,220,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + L, py - L * 0.37); ctx.stroke();
          if (shoot.t > 1.1) shoot = null;
        }
        requestAnimationFrame(draw);
      }
    };
    make();
    addEventListener('resize', () => { make(); if (reduced) draw(performance.now()); });
    requestAnimationFrame(draw);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 })
    : null;
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  /* ---------- Toast ---------- */
  const toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  let toastTimer;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200); };

  /* ---------- Copy email ---------- */
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const text = b.getAttribute('data-copy');
    try { await navigator.clipboard.writeText(text); toast(T.copied); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand && document.execCommand('copy'); ta.remove();
      toast(ok ? T.copied : T.copyFail);
    }
  }));

  /* ---------- Lightbox ---------- */
  const lb = document.querySelector('.lightbox');
  if (lb) {
    const big = lb.querySelector('img');
    document.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
      const img = b.querySelector('img'); big.src = img.src; big.alt = img.alt; lb.classList.add('open');
    }));
    const close = () => lb.classList.remove('open');
    lb.addEventListener('click', close);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------- Mini demo ---------- */
  const stage = document.getElementById('demo');
  if (!stage) return;
  const cv = stage.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const msg = stage.querySelector('.demo-msg');
  const movesEl = document.getElementById('demo-moves');
  const MAP = [
    '.oooo....',
    '.oSoo..oo',
    '.oooooooo',
    '...oo.oGo',
    '...oooooo',
  ];
  const PAR = 9;
  let start, goal;
  MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'S') start = { x, y, o: 's' }; if (c === 'G') goal = { x, y }; }));
  const floor = (x, y) => (MAP[y] && MAP[y][x] && MAP[y][x] !== '.');
  const cells = (s) => (s.o === 's' ? [[s.x, s.y]] : s.o === 'x' ? [[s.x, s.y], [s.x + 1, s.y]] : [[s.x, s.y], [s.x, s.y + 1]]);
  const roll = (s, d) => {
    const { x, y, o } = s;
    if (o === 's') return d === 'E' ? { x: x + 1, y, o: 'x' } : d === 'W' ? { x: x - 2, y, o: 'x' } : d === 'S' ? { x, y: y + 1, o: 'y' } : { x, y: y - 2, o: 'y' };
    if (o === 'x') return d === 'E' ? { x: x + 2, y, o: 's' } : d === 'W' ? { x: x - 1, y, o: 's' } : d === 'S' ? { x, y: y + 1, o } : { x, y: y - 1, o };
    return d === 'S' ? { x, y: y + 2, o: 's' } : d === 'N' ? { x, y: y - 1, o: 's' } : d === 'E' ? { x: x + 1, y, o } : { x: x - 1, y, o };
  };
  const box = (s) => {
    const [dx, dy, dz] = s.o === 's' ? [1, 1, 2] : s.o === 'x' ? [2, 1, 1] : [1, 2, 1];
    return [s.x, s.y, 0, s.x + dx, s.y + dy, dz];
  };

  let state = { ...start }, moves = 0, anim = null, done = false, msgTimer;
  let W = 0, H = 0, TW = 60, TH = 30, TZ = 36, OX = 0, OY = 0, dpr = 1;

  const layout = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = stage.getBoundingClientRect();
    W = r.width; H = Math.max(r.height, 280);
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.height = H + 'px';
    const cols = MAP[0].length, rows = MAP.length;
    // Fit the whole board (plus room for a standing block) inside the stage.
    // In tile widths: the board is (cols+rows)/2 wide and (cols+rows)/4 tall, plus 1.2 for a standing block.
    const spanX = (cols + rows) / 2, spanY = (cols + rows) / 4 + 1.5;
    TW = Math.min((W * 0.9) / spanX, (H * 0.86) / spanY, 92);
    TH = TW / 2; TZ = TW * 0.6;
    const minX = -rows * TW / 2, maxX = cols * TW / 2;
    OX = (W - (maxX - minX)) / 2 - minX;
    const boardH = (cols + rows) * TH / 2;
    OY = (H - boardH) / 2 + TZ * 0.9;
    render();
  };
  const P = (x, y, z) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - z * TZ];
  const poly = (pts, fill, stroke) => {
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  const drawBox = ([x0, y0, z0, x1, y1, z1], c, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.2;
    poly([P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], c.left, c.edge);
    poly([P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z0)], c.right, c.edge);
    poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.top, c.edge);
    ctx.globalAlpha = 1;
  };
  const TILE = { top: '#2c2a86', left: '#1b1959', right: '#221f6e', edge: 'rgba(150,140,255,0.55)' };
  const BLOCK = { top: '#d8ccff', left: '#9b86f5', right: '#b4a3ff', edge: 'rgba(255,255,255,0.85)' };
  const GOAL_C = { top: '#123c5a', left: '#0b2438', right: '#0f2f48', edge: 'rgba(98,228,255,0.9)' };

  const render = (blockBox = box(state), alpha = 1) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const tiles = [];
    MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') tiles.push([x, y, c]); }));
    tiles.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    const front = blockBox[3] + blockBox[4] - 2; // tiles deeper than the block's front edge are drawn after it
    const t = performance.now() / 1000;
    const drawTile = ([x, y, c]) => {
      if (c === 'G') {
        drawBox([x, y, -0.22, x + 1, y + 1, 0], GOAL_C);
        const glow = 0.55 + 0.35 * Math.sin(t * 3);
        ctx.lineWidth = 2.4;
        poly([P(x + 0.15, y + 0.15, 0.01), P(x + 0.85, y + 0.15, 0.01), P(x + 0.85, y + 0.85, 0.01), P(x + 0.15, y + 0.85, 0.01)], `rgba(98,228,255,${glow * 0.25})`, `rgba(98,228,255,${glow})`);
      } else drawBox([x, y, -0.22, x + 1, y + 1, 0], TILE);
    };
    tiles.filter(([x, y]) => x + y <= front).forEach(drawTile);
    drawBox(blockBox, BLOCK, alpha);
    tiles.filter(([x, y]) => x + y > front).forEach(drawTile);
  };

  const showMsg = (text, ms = 2600) => {
    msg.textContent = text; msg.classList.add('show');
    clearTimeout(msgTimer);
    if (ms) msgTimer = setTimeout(() => msg.classList.remove('show'), ms);
  };
  const setMoves = () => { movesEl.textContent = moves; };

  // Animate the block between two boxes. A timer guarantees the move finishes even when the browser pauses
  // animation frames (background tab), so input is never stuck.
  const tween = (from, to, ms, lift, then, fade) => {
    const t0 = performance.now();
    let finished = false;
    anim = true;
    const finish = () => {
      if (finished) return;
      finished = true; clearTimeout(guard);
      render(to, fade ? 0 : 1);
      anim = null; then && then();
    };
    const step = (now) => {
      if (finished) return;
      const k = Math.min((now - t0) / ms, 1);
      if (k >= 1) return finish();
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const b = from.map((v, i) => v + (to[i] - v) * e);
      const up = lift * Math.sin(Math.PI * k);
      b[2] += up; b[5] += up;
      render(b, fade ? 1 - k : 1);
      requestAnimationFrame(step);
    };
    const guard = setTimeout(finish, ms + 60);
    requestAnimationFrame(step);
  };

  const move = (d) => {
    if (anim || done) return;
    const next = roll(state, d);
    const from = box(state), to = box(next);
    moves++; setMoves();
    const ok = cells(next).every(([x, y]) => floor(x, y));
    if (!ok) {
      const prev = state;
      tween(from, to, 170, 0.45, () => {
        const sunk = to.slice(); sunk[2] -= 4; sunk[5] -= 4;
        tween(to, sunk, 420, 0, () => { state = prev; render(); showMsg(T.fall); }, true);
      });
      return;
    }
    state = next;
    tween(from, to, 170, 0.45, () => {
      if (state.o === 's' && state.x === goal.x && state.y === goal.y) {
        done = true;
        const sunk = to.slice(); sunk[2] -= 2.2; sunk[5] -= 2.2;
        tween(to, sunk, 650, 0, () => showMsg(T.win(moves), 0), true);
      }
    });
  };
  const reset = () => {
    if (anim) return;
    state = { ...start }; moves = 0; done = false; setMoves(); msg.classList.remove('show'); render();
  };

  // Screen directions: the board is drawn in isometric view, so each grid direction is a diagonal on screen.
  const KEYS = { ArrowUp: 'N', ArrowRight: 'E', ArrowDown: 'S', ArrowLeft: 'W', w: 'N', d: 'E', s: 'S', a: 'W' };
  cv.addEventListener('keydown', (e) => { const d = KEYS[e.key]; if (d) { e.preventDefault(); move(d); } });
  document.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => move(b.getAttribute('data-dir'))));
  document.getElementById('demo-reset').addEventListener('click', reset);
  let sx = 0, sy = 0, tracking = false;
  cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointerup', (e) => {
    if (!tracking) return; tracking = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < 18) return;
    move(dx > 0 ? (dy < 0 ? 'N' : 'E') : (dy > 0 ? 'S' : 'W'));
  });
  cv.addEventListener('pointercancel', () => { tracking = false; });

  // Keep the goal glowing while the demo is on screen.
  let visible = false;
  const loop = () => { if (visible && !anim && !done) render(); if (visible && !reduced) requestAnimationFrame(loop); };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(stage);
  addEventListener('resize', layout);
  layout();
})();
