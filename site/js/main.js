/* =====================================================================
   ARCEDO SYSTEMS · "Energy in Motion" — interactions
   Section → Details.so reference mechanism:
     hero ............ Sundrop (radial scroll scatter, p^1.5, late smoothstep fade) + window expansion,
                       then a scroll-scrubbed film with 3 synced story captions (Generate · Store · Power)
     intro ........... Google Health (sticky 300vh stage, scattered cards converge into one grid)
     solutions ....... Extrafazant (pinned 3D depth stack, power2.in dismissal, badge 0→180°, pointer tilt)
     projects ........ The Art of Documentary (sticky panels, scale 1→0.9 + brightness 100→30% scrub)
     technology ...... Grail (3D card spiral → deck → isolate → ink reveal → card flip, plus indented statement)
     footprint ....... ViV MGMT (pointer pan, currentX += 0.05 × (target − current))
     final scene ..... ViV MGMT (staggered columns with independent power3 easing + character scrub)
   ===================================================================== */
(() => {
  const ARC = window.ARC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = () => matchMedia('(min-width: 992px)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll (Lenis, driven by the GSAP ticker) ---------- */
  let lenis = null;
  if (!reduced && typeof Lenis !== 'undefined' && hasGsap) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, offset = 0) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else { const y = typeof target === 'number' ? target : $(target).getBoundingClientRect().top + scrollY + offset; scrollTo_(y); }
  };
  const scrollTo_ = (y) => window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault(); closeMenus();
    scrollTo(t, a.getAttribute('href') === '#top' ? 0 : -10);
  });

  /* ---------- reveal (one-shot) ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], h2.h-xl, [data-statement], .tech__center, .sus__in').forEach((el, i) => io.observe(el));
  $$('.intro__head [data-reveal]').forEach((el, i) => el.style.setProperty('--d', `${0.2 + i * 0.15}s`));

  /* ---------- count-ups ---------- */
  const countIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.count;
    if (reduced) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => { const k = clamp((t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.4 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* =================== HEADER =================== */
  const hdr = $('#hdr');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY, d = y - lastY;
    hdr.classList.toggle('is-solid', y > 40);
    if (y > 80 && d >= 8 && !hdr.contains(document.activeElement)) hdr.classList.add('is-hidden');   // Google Health: hide on the way down
    else if (d < -2 || y < 80) hdr.classList.remove('is-hidden');                                    // …return on the way up
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const megaBtns = $$('.has-mega > button');
  const closeMenus = () => {
    megaBtns.forEach((b) => { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; });
    const burger = $('.hdr__burger'); burger.setAttribute('aria-expanded', 'false'); $('#mobile-menu').hidden = true; document.body.style.overflow = '';
    lenis && lenis.start();
  };
  let megaT = 0;
  megaBtns.forEach((b) => {
    const panel = $('#' + b.getAttribute('aria-controls'));
    const open = () => { clearTimeout(megaT); megaBtns.forEach((o) => { if (o !== b) { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; } }); b.setAttribute('aria-expanded', 'true'); panel.hidden = false; };
    const close = () => { megaT = setTimeout(() => { b.setAttribute('aria-expanded', 'false'); panel.hidden = true; }, 180); };
    b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? (b.setAttribute('aria-expanded', 'false'), (panel.hidden = true)) : open()));
    b.parentElement.addEventListener('mouseenter', open); b.parentElement.addEventListener('mouseleave', close);
    panel.addEventListener('mouseenter', () => clearTimeout(megaT)); panel.addEventListener('mouseleave', close);
    // image reveal: hovering a link wipes its photo into the figure
    const fig = $('.mega__fig', panel);
    $$('a[data-img]', panel).forEach((a) => a.addEventListener('mouseenter', () => {
      const cur = $('img:last-of-type', fig); if (cur && cur.getAttribute('src') === a.dataset.img) return;
      const img = new Image(); img.src = a.dataset.img; img.alt = ''; img.className = 'is-new';
      fig.insertBefore(img, $('figcaption', fig));
      const imgs = $$('img', fig); if (imgs.length > 2) imgs[0].remove();
    }));
    $$('a[data-sol]', panel).forEach((a) => a.addEventListener('click', () => { pendingSol = +a.dataset.sol; }));
    $$('a[data-co]', panel).forEach((a) => a.addEventListener('click', () => selectCo(+a.dataset.co, true)));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenus(); });
  $('.hdr__burger').addEventListener('click', (e) => {
    const b = e.currentTarget, open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); $('#mobile-menu').hidden = !open;
    document.body.style.overflow = open ? 'hidden' : ''; open ? lenis && lenis.stop() : lenis && lenis.start();
    $$('.mnav__list li').forEach((li, i) => li.style.setProperty('--i', i));
  });

  /* =================== HERO · The Energy Horizon =================== */
  const hero = $('.hero');
  $$('.piece', hero).forEach((p, i) => p.style.setProperty('--i', i));
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  const win = $('[data-window]'), video = $('.hero__video'), pieces = $$('.piece', hero);
  // the window starts as a horizon strip and opens to full bleed: clip-path inset driven by scroll
  const winBox = () => {
    const W = hero.clientWidth, H = hero.clientHeight, mob = W < 768;
    // never overlap the headline block: start below wherever the copy actually ends
    const copyEl = $('.hero__copy'), copyBottom = copyEl.offsetTop + copyEl.offsetHeight;
    const w = mob ? W - 2 * Math.max(18, W * 0.04) : W < 1024 ? W * 0.8 : Math.min(W * 0.58, 980);
    const top = Math.max(H * (mob ? 0.6 : 0.61), copyBottom + (mob ? 46 : 40));
    const h = Math.max(120, Math.min(H * 0.3, H - top - 44));
    return { W, H, t: top, r: (W - w) / 2, b: H - top - h, l: (W - w) / 2 };
  };
  // phones: the two photos sit on the window's top corners
  const seatPieces = () => { if (hero.clientWidth >= 768) { pieces.forEach((p) => (p.style.top = '')); return; } const b = winBox(); pieces.forEach((p) => (p.style.top = b.t - 6 + 'px')); };
  // while the window is a strip it frames the horizon of the footage (row ~42%), then eases to the full frame
  const setWin = (e, pr = 0) => {
    const b = winBox(), k = 1 - e;
    win.style.clipPath = `inset(${b.t * k}px ${b.r * k}px ${b.b * k}px ${b.l * k}px round ${22 * k}px)`;
    const sEnd = 1 + 0.18 * pr, sInit = 1.25, s = sInit + (sEnd - sInit) * e;
    const stripMid = b.t + (b.H - b.t - b.b) / 2, tInit = stripMid - (b.W < 768 ? 0.58 : 0.56) * sInit * b.H, tEnd = -(sEnd - 1) * b.H * 0.5;
    video.style.transform = `translateY(${tInit + (tEnd - tInit) * e}px) scale(${s})`;
  };
  win.style.cssText += ';position:absolute;inset:0;width:auto;height:auto;translate:none;border-radius:0;';
  setWin(0); seatPieces();
  let pieceVec = [];
  const measurePieces = () => {
    const hr = hero.getBoundingClientRect(), cx = hr.width / 2, cy = hr.height / 2, half = Math.hypot(hr.width, hr.height) / 2;
    pieceVec = pieces.map((p) => {
      const r = p.getBoundingClientRect(), px = r.left - hr.left + r.width / 2, py = r.top - hr.top + r.height / 2;
      const dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1;
      return { ux: dx / len, uy: dy / len, travel: half * (0.7 + Math.max(r.width, r.height) / 400) };
    });
  };
  measurePieces();
  let heroE = 0, heroP = 0;

  /* energy circuit: right-angled traces (the film's own visual language) from every photo into the window,
     drawn in on load, then orange pulses travel along them and flash at the window's edge */
  const circuit = $('.hero__circuit'), sun = $('.hero__sun');
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
  const buildCircuit = () => {
    circuit.replaceChildren();
    const W = hero.clientWidth;
    if (W < 768 || reduced || !circuit.animate) return;
    const b = winBox(), L = b.l, R = W - b.r, T = b.t, B = b.H - b.b, r = 16;
    circuit.setAttribute('viewBox', `0 0 ${W} ${b.H}`);
    // polyline with rounded corners
    const roundPath = (pts) => {
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let k = 1; k < pts.length - 1; k++) {
        const [ax, ay] = pts[k - 1], [px, py] = pts[k], [nx, ny] = pts[k + 1];
        const l1 = Math.hypot(px - ax, py - ay), l2 = Math.hypot(nx - px, ny - py), rr = Math.min(r, l1 / 2, l2 / 2);
        if (rr < 1) { d += `L${px} ${py}`; continue; }
        d += `L${px - ((px - ax) / l1) * rr} ${py - ((py - ay) / l1) * rr}Q${px} ${py} ${px + ((nx - px) / l2) * rr} ${py + ((ny - py) / l2) * rr}`;
      }
      const [lx, ly] = pts[pts.length - 1];
      return d + `L${lx} ${ly}`;
    };
    const live = pieces.map((p, i) => ({ p, i, cx: p.offsetLeft, cy: p.offsetTop }))
      .filter((o) => o.p.offsetParent && !(o.cx > L - 20 && o.cx < R + 20 && o.cy > T - 20)); // skip photos sitting on the window
    // photos above the window travel on their own "bus" lane just under the buttons, so traces never cross the copy or each other
    const lanes = {};
    ['l', 'r'].forEach((side) => {
      live.filter((o) => o.cy < T - 10 && (side === 'l' ? o.cx < W / 2 : o.cx >= W / 2))
        .sort((a, c) => (side === 'l' ? a.cx - c.cx : c.cx - a.cx)) // farthest out first → lowest lane, entry nearest the corner
        .forEach((o, k) => (lanes[o.i] = k));
    });
    live.forEach(({ p, i, cx, cy }) => {
      let pts, ex, ey;
      if (lanes[i] !== undefined) {
        const k = lanes[i], busY = T - 14 - 22 * k, left = cx < W / 2;
        ex = left ? Math.max(cx, L + 40 + 36 * k) : Math.min(cx, R - 40 - 36 * k); ey = T;
        pts = Math.abs(ex - cx) < 2 ? [[cx, cy], [cx, T]] : [[cx, cy], [cx, busY], [ex, busY], [ex, T]];
      } else {
        // beside the window: drop, then run into the side edge
        ex = cx < L ? L : R; ey = clamp(cy, T + 30, B - 30);
        pts = Math.abs(ey - cy) < r ? [[cx, ey], [ex, ey]] : [[cx, cy], [cx, ey], [ex, ey]];
      }
      const d = roundPath(pts);
      const tr = mk('path', { d, class: 'tr' }), pl = mk('path', { d, class: 'pl' });
      const gl = mk('circle', { cx: ex, cy: ey, r: 5, class: 'gl' }), nd = mk('circle', { cx: ex, cy: ey, r: 4.5, class: 'nd' });
      circuit.append(tr, pl, gl, nd);
      const len = tr.getTotalLength();
      tr.style.strokeDasharray = len;
      tr.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1100, delay: 650 + i * 90, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
      nd.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1500 + i * 90, fill: 'both' });
      const seg = 34, dur = (1300 + len * 1.4) / 0.7, delay = 1900 + i * 520;
      pl.style.strokeDasharray = `${seg} ${len + seg}`; pl.style.strokeDashoffset = seg;
      pl.animate([{ strokeDashoffset: seg, offset: 0 }, { strokeDashoffset: -len, offset: 0.7 }, { strokeDashoffset: -len, offset: 1 }], { duration: dur, delay, iterations: Infinity, easing: 'linear' });
      gl.animate([
        { opacity: 0, transform: 'scale(1)', offset: 0 }, { opacity: 0, transform: 'scale(1)', offset: 0.66 },
        { opacity: 0.95, transform: 'scale(1.3)', offset: 0.7 }, { opacity: 0, transform: 'scale(3.4)', offset: 0.9 }, { opacity: 0, transform: 'scale(1)', offset: 1 },
      ], { duration: dur, delay, iterations: Infinity });
    });
  };
  buildCircuit();
  let rT = 0;
  addEventListener('resize', () => { seatPieces(); measurePieces(); setWin(heroE, heroP); clearTimeout(rT); rT = setTimeout(buildCircuit, 150); });

  /* pointer depth: photos drift by size (bigger = nearer), the sun follows a little */
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const depth = pieces.map((p) => p.offsetWidth / 120);
    let mx = 0, my = 0, cx = 0, cy = 0, pRaf = 0;
    const tick = () => {
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      if (heroP < 0.02) {
        pieces.forEach((p, i) => { p.style.setProperty('--px', `${(-cx * 22 * depth[i]).toFixed(1)}px`); p.style.setProperty('--py', `${(-cy * 16 * depth[i]).toFixed(1)}px`); });
        sun.style.setProperty('--sx', `${(cx * 30).toFixed(1)}px`); sun.style.setProperty('--sy', `${(cy * 20).toFixed(1)}px`);
      }
      pRaf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!pRaf) pRaf = requestAnimationFrame(tick); });
  }
  /* video timeline: at rest it plays the opening (sunlight arriving) once and holds on that frame;
     as soon as the visitor scrolls, the scroll position owns the playhead (eased, so it never jumps) */
  const T_REST = 2.2;
  let vDur = 15, vTarget = T_REST, vCur = 0, vOwned = false, scrubbing = false;
  video.addEventListener('loadedmetadata', () => { vDur = video.duration || 15; if (reduced) video.currentTime = Math.min(10.5, vDur - 0.1); });
  video.addEventListener('timeupdate', () => { if (!vOwned && video.currentTime >= T_REST) { video.pause(); vCur = video.currentTime; } });
  // scrubbing needs the whole file in memory (seeking a streamed file stalls, and fails on hosts without byte ranges)
  const vSrc = matchMedia('(max-width: 767px)').matches ? 'site/video/hero-energy-480.mp4' : 'site/video/hero-energy-720.mp4';
  const useStream = () => { video.preload = 'auto'; video.load(); if (reduced) return; video.addEventListener('loadeddata', () => { if (!vOwned) video.play().catch(() => {}); }, { once: true }); };
  fetch(vSrc).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => {
    video.src = URL.createObjectURL(b);
    video.addEventListener('loadeddata', () => {
      if (vOwned) { video.currentTime = vCur; } else if (!reduced) video.play().catch(() => {});
    }, { once: true });
  }).catch(useStream);
  const scrubLoop = () => {
    const d = vTarget - vCur;
    if (Math.abs(d) > 0.004) { vCur += d * 0.16; if (!video.seeking) video.currentTime = vCur; requestAnimationFrame(scrubLoop); }
    else { vCur = vTarget; if (!video.seeking) video.currentTime = vCur; scrubbing = false; }
  };
  const scrubTo = (t) => {
    if (!vOwned) { vOwned = true; video.pause(); vCur = video.currentTime; }
    vTarget = t; if (!scrubbing) { scrubbing = true; requestAnimationFrame(scrubLoop); }
  };
  // story chapters in video seconds: panel lights up → battery charges → dusk, the home stays lit
  const CH = [[3, 7.6], [7.6, 11.2], [11.2, 99]];
  const chaps = $$('.hero__chap', hero), rail = $('.hero__rail'), railBar = $('.hero__rail-bar i', hero), railItems = $$('.hero__rail li', hero);
  if (hasGsap && !reduced) {
    const copy = $('.hero__copy'), lines = $$('.hero__title .mask > span'), shade = $('.hero__shade'), cue = $('.hero__scroll');
    ScrollTrigger.create({
      trigger: hero, start: 'top top', end: '+=360%', pin: true, scrub: true, anticipatePin: 1,
      onUpdate: (s) => {
        const pr = s.progress; heroP = pr;
        // act 1 (first 42% of the pin): the original opening — pieces scatter, window opens, headline leaves
        const q = clamp(pr / 0.42);
        // Sundrop scatter: travel × p^1.5, fade = 1 − smoothstep(.55, 1, p)
        const p = clamp(q / 0.45), m = Math.pow(p, 1.5), op = 1 - smooth(0.55, 1, p);
        pieces.forEach((el, i) => { const v = pieceVec[i]; if (!v) return; el.style.transform = `translate(${v.ux * v.travel * m}px, ${v.uy * v.travel * m}px)`; el.style.opacity = op; });
        heroE = smooth(0.1, 0.62, q); setWin(heroE, pr);
        shade.style.background = `linear-gradient(180deg, rgba(2,98,166,${0.08 * heroE}) 0%, rgba(2,98,166,${0.06 + 0.08 * heroE}) 45%, rgba(2,62,110,${0.3 + 0.45 * heroE}) 100%)`;
        const c = smooth(0.04, 0.3, q);
        lines.forEach((l, i) => { l.style.transform = `translateY(${-130 * smooth(0.04 + i * 0.03, 0.26 + i * 0.03, q)}%)`; l.style.opacity = String(1 - smooth(0.2 + i * 0.03, 0.3 + i * 0.03, q)); });
        $$('.fade', copy).forEach((f) => { f.style.opacity = String(1 - c); f.style.transform = `translateY(${-30 * c}px)`; });
        cue.style.opacity = String(1 - smooth(0, 0.08, pr));
        // circuit and sun clear away with the opening
        circuit.style.opacity = String(1 - smooth(0, 0.35, p));
        // (inline opacity only once scrolling, so it never cancels the CSS entrance)
        sun.style.opacity = pr > 0.001 ? String(1 - c) : ''; sun.style.marginTop = `${(-12 * c).toFixed(2)}vh`;
        // act 2: scroll scrubs the film from the rest frame to the end (pin 12% → 96%)
        const vt = clamp((pr - 0.12) / 0.84), t = T_REST + (vDur - 0.05 - T_REST) * vt;
        if (pr > 0.002 || vOwned) scrubTo(t);
        // captions follow the film's own beats, only once the frame is full-bleed
        const gate = smooth(0.7, 1, heroE);
        let active = -1;
        chaps.forEach((el, i) => {
          const [a, b] = CH[i], inn = smooth(a, a + 0.5, t), out = 1 - smooth(b - 0.5, b, t), o = inn * out * gate;
          if (o > 0.5) active = i;
          el.style.opacity = o.toFixed(3);
          el.style.transform = `translateY(${(36 * (1 - inn) - 36 * (1 - out)).toFixed(1)}px)`;
        });
        rail.style.opacity = gate.toFixed(3);
        railBar.style.transform = `scaleX(${vt.toFixed(4)})`;
        railItems.forEach((li, i) => li.classList.toggle('on', i === active));
        hdr.dataset.theme = heroE > 0.6 ? 'dark' : 'light';
      },
    });
  }

  /* =================== INTRO · gather into one grid (Google Health) =================== */
  const gather = $('[data-gather]');
  if (hasGsap && !reduced && gather) {
    const items = $$('.gi', gather), center = $('[data-center]', gather);
    const from = items.map((el) => el.dataset.from.split(',').map(Number));
    let kIn = 0;
    const apply = (k) => items.forEach((el, i) => {
      const [x, y, r] = from[i]; const q = 1 - k;
      el.style.transform = `translate(${x * q}vw, ${y * q}vh) rotate(${r * q}deg) scale(${0.86 + 0.14 * k})`;
      el.style.opacity = String(0.35 + 0.65 * kIn);
    });
    apply(0);
    ScrollTrigger.create({
      trigger: gather, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (s) => {
        // hold scattered, then converge (power-in/out curve), like the authored Lottie keys
        const k = smooth(0.18, 0.66, s.progress); kIn = smooth(0, 0.2, s.progress);
        apply(k);
        const c = smooth(0.2, 0.55, s.progress);
        center.style.transform = `scale(${1 - 0.35 * c})`; center.style.opacity = String(1 - c);
      },
    });
  }

  /* =================== SOLUTIONS · depth stack (Extrafazant) =================== */
  const solSec = $('#solutions'), stack = $('[data-stack]'), info = $('[data-info]');
  const cards = $$('.card', stack);
  const inner = document.createElement('div'); inner.className = 'sol__stack-in'; cards.forEach((c) => inner.appendChild(c)); stack.appendChild(inner);
  const idxBtns = $$('.sol__index button');
  let solActive = -1, pendingSol = null, solST = null;
  const showSol = (i) => {
    if (i === solActive) return; solActive = i;
    const s = ARC.solutions[i];
    info.innerHTML = `<h3>${s.name}</h3><p>${s.text}</p><ul>${s.facts.map((f) => `<li>${f}</li>`).join('')}</ul>`;
    idxBtns.forEach((b, k) => b.classList.toggle('is-on', k === i));
  };
  showSol(0);
  // phones: each card keeps its text underneath
  cards.forEach((c, i) => { const p = document.createElement('p'); p.className = 'card__m'; p.textContent = ARC.solutions[i].text; c.after(p); });
  const mstyle = document.createElement('style');
  mstyle.textContent = '.card__m{display:none}@media(max-width:991px){.card__m{display:block;margin:-.2em 0 1.2em;font-size:.9rem;color:rgba(255,255,255,.82)}}';
  document.head.appendChild(mstyle);
  if (hasGsap) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 992px)', () => {
      const n = cards.length, H = () => innerHeight;
      // at most 2 cards show behind the front one (deeper cards wait, hidden, until they move up a slot),
      // so the stack never climbs into the heading
      const STEP = 22, SHOW = 2;
      const slotVars = (d) => ({ z: -120 * d, y: -STEP * d, opacity: d > SHOW ? 0 : 1 });
      const slot = (el, d) => gsap.set(el, slotVars(d));
      cards.forEach((c, i) => { slot(c, i); c.style.zIndex = n - i; });
      const tl = gsap.timeline({ paused: true });
      for (let k = 0; k < n - 1; k++) {
        tl.to(cards[k], { y: () => 0.9 * H(), duration: 1, ease: 'power2.in' }, k)
          .to(cards[k], { opacity: 0, duration: 0.25, ease: 'none' }, k + 0.7);
        for (let j = k + 1; j < n; j++) tl.to(cards[j], { ...slotVars(j - k - 1), duration: 1, ease: 'none' }, k);
      }
      const badge = $('[data-badge]');
      tl.to(badge, { rotation: 180, duration: n - 1, ease: 'none' }, 0);
      solST = ScrollTrigger.create({
        trigger: $('.sol__pin'), start: 'top top', end: () => `+=${H() * 0.9 * (n - 1)}`, pin: true, anticipatePin: 1,
        onUpdate: (s) => { tl.progress(s.progress); showSol(Math.min(n - 1, Math.round(s.progress * (n - 1)))); },
        onEnter: () => { if (pendingSol !== null) { goSol(pendingSol); pendingSol = null; } },
      });
      // secondary pointer tilt (±3° / ±5°)
      const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3' });
      const pin = $('.sol__pin');
      const mv = (e) => { if (reduced) return; const r = pin.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; rx(-6 * ny); ry(10 * nx); };
      const lv = () => { rx(0); ry(0); };
      pin.addEventListener('mousemove', mv); pin.addEventListener('mouseleave', lv);
      return () => { pin.removeEventListener('mousemove', mv); pin.removeEventListener('mouseleave', lv); tl.kill(); solST = null; gsap.set([...cards, inner, badge], { clearProps: 'all' }); };
    });
  }
  const goSol = (i) => {
    if (solST) scrollTo(solST.start + (solST.end - solST.start) * (i / (cards.length - 1)) + 2);
    else { showSol(i); scrollTo('#solutions'); }
  };
  idxBtns.forEach((b) => b.addEventListener('click', () => goSol(+b.dataset.go)));

  /* =================== COMPANIES · ecosystem =================== */
  const coBtns = $$('.eco__list button'), coImgs = $('[data-eco-imgs]'), orbit = $('[data-orbit]');
  // orbit: the 6 companies around the Arcedo core (the PPT wheel, reduced to a diagram)
  const R0 = 82, cx0 = 110, cy0 = 110;
  orbit.innerHTML = `<circle cx="110" cy="110" r="${R0}" fill="none" stroke="rgba(255,255,255,.45)" stroke-dasharray="3 5"/>
    <circle cx="110" cy="110" r="28" fill="#fff"/><text x="110" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#0262a6" font-family="Poppins">Arcedo</text>
    ${ARC.companies.map((c, i) => { const a = (-90 + i * 60) * Math.PI / 180; return `<circle data-node="${i}" cx="${cx0 + R0 * Math.cos(a)}" cy="${cy0 + R0 * Math.sin(a)}" r="9" fill="#fff" stroke="${c.planned ? '#ef9033' : '#fff'}" stroke-dasharray="${c.planned ? '3 3' : '0'}" stroke-width="2"/>`; }).join('')}
    <circle data-pulse r="5" fill="#fe9732"/>`;
  let coActive = -1, coTimer = 0, coAuto = true;
  const selectCo = (i, user) => {
    if (user) coAuto = false;
    if (i === coActive) return; coActive = i;
    const c = ARC.companies[i];
    coBtns.forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    const img = new Image(); img.src = c.img; img.alt = ''; img.className = coImgs.children.length ? 'is-new' : '';
    coImgs.appendChild(img); while (coImgs.children.length > 2) coImgs.firstElementChild.remove();
    const plate = $('.eco__plate'); const fresh = plate.cloneNode(true); plate.replaceWith(fresh);
    $('[data-eco-logo]', fresh).src = c.logo; $('[data-eco-logo]', fresh).alt = c.name;
    $('[data-eco-line]', fresh).textContent = c.line; $('[data-eco-text]', fresh).textContent = c.text;
    $$('[data-node]', orbit).forEach((n, k) => { n.setAttribute('fill', k === i ? '#fe9732' : '#fff'); n.setAttribute('r', k === i ? 12 : 9); });
    const a = (-90 + i * 60) * Math.PI / 180, pulse = $('[data-pulse]', orbit);
    pulse.setAttribute('cx', cx0 + (R0 - 30) * Math.cos(a)); pulse.setAttribute('cy', cy0 + (R0 - 30) * Math.sin(a));
  };
  coBtns.forEach((b) => { b.addEventListener('click', () => selectCo(+b.dataset.co, true)); b.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && selectCo(+b.dataset.co, true)); });
  selectCo(0);
  // gentle autoplay while the section is visible, until the visitor takes over
  new IntersectionObserver(([e]) => {
    clearInterval(coTimer);
    if (e.isIntersecting && !reduced) coTimer = setInterval(() => { if (coAuto) selectCo((coActive + 1) % ARC.companies.length); }, 5200);
  }, { threshold: 0.4 }).observe($('#companies'));

  /* =================== PROJECTS · documentary (The Art of Documentary) =================== */
  const panels = $('[data-panels]');
  panels.innerHTML = ARC.projects.map((p, i) => `
    <article class="panel" aria-labelledby="pj-${i}">
      <div class="panel__in">
        <img class="panel__img" src="${p.img}" alt="${p.title}, ${p.loc}" loading="${i < 2 ? 'eager' : 'lazy'}">
        <div class="panel__body">
          <h3 class="panel__title" id="pj-${i}">${p.title}</h3>
          <p class="panel__cap">${p.cap}</p>
          <div class="panel__row">
            <div><p class="panel__k">Project ${String(i + 1).padStart(2, '0')}</p><p>${p.tech}</p></div>
            <div><p class="panel__k">Client and location</p><p>${p.client}<br>${p.loc}</p></div>
            <div><p class="panel__k">Details</p><ul><li>Scope: ${p.scope}</li><li>Capacity: ${p.cap}</li><li>Date: ${p.date}</li></ul></div>
          </div>
        </div>
      </div>
    </article>`).join('');
  if (hasGsap && !reduced) {
    const list = $$('.panel', panels);
    list.forEach((panel, i) => {
      if (i === list.length - 1) return;
      const inEl = $('.panel__in', panel), img = $('.panel__img', panel);
      const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top top', end: 'bottom top', scrub: true } });
      tl.fromTo(inEl, { scale: 1, filter: 'brightness(100%)' }, { scale: 0.9, filter: 'brightness(30%)', ease: 'none' });
      if (innerWidth <= 480) tl.fromTo(img, { yPercent: -20 }, { yPercent: 0, ease: 'none' }, '<');
    });
  }

  /* =================== TECHNOLOGY · Grail =================== *
   * p = scroll into the section in viewport heights.
   * spiral: angle (i−rot)·0.65, vertical step 0.4, auto-rotation 0.15 cards/s, pointer tilt
   * gather 0.18→0.72 (rotation stops, nearest card latched) · isolate 1.18→1.70 (others → 0, selected → 1.35)
   * ink 1.9→2.6 · flip 1.95→2.55 · settle 2.15→2.6 (scale 0.86, move up) · title fades over the first 0.33
   * ================================================================ */
  const gr = $('[data-grail]'), canvas = $('.tech__canvas'), techCenter = $('.tech__center');
  const field = $('.gr__field'), grTitle = $('.gr__title');
  const shots = ARC.gallery.filter((g) => g !== 'monitoring-room').slice(0, 18);
  const N = shots.length;
  field.innerHTML = `<div class="gr__rig">${shots.map((g) => `<div class="gr__card"><div class="gr__face gr__front"><img src="site/img/${g}.webp" alt="" loading="lazy" decoding="async"></div><div class="gr__face gr__back"><img src="site/img/monitoring-room.webp" alt="" loading="lazy" decoding="async"></div></div>`).join('')}</div>`;
  const rig = $('.gr__rig', field), grCards = $$('.gr__card', field);
  let inkP = 0;
  const gl = reduced ? null : canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  let drawInk = () => {};
  if (gl) {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t,k;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
      void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=(uv-.5)*vec2(r.x/r.y,1.);
        vec2 w=q*2.2+vec2(fbm(q*2.+t*.15),fbm(q*2.-t*.12));
        float d=length(q)/0.95+ (fbm(w*1.4+t*.1)-.5)*.55*(1.-k*k);
        float m=smoothstep(k*1.45, k*1.45-.08, d);
        vec3 bg=vec3(.004,.247,.42), ink=vec3(.89,.933,.973);
        gl_FragColor=vec4(mix(bg,ink,m),1.);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uK = gl.getUniformLocation(pr, 'k');
    const size = () => { const dpr = Math.min(devicePixelRatio, 1.5); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
    size(); addEventListener('resize', size);
    drawInk = (time) => { gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, time); gl.uniform1f(uK, inkP); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  } else { canvas.style.background = '#e3eef8'; }

  if (reduced || !hasGsap) {
    gr.classList.add('gr--static');
  } else {
    const lerp = (a, b, t) => a + (b - a) * t;
    const wrap = (d) => { d = ((d % N) + N) % N; return d >= N / 2 ? d - N : d; };
    let rot = 0, latch = null, tiltX = 0, tiltY = 0, tx = 0, ty = 0, last = performance.now(), grVisible = false, grRaf = 0, inkDrawn = -1;
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      const H = innerHeight, cw = grCards[0].offsetWidth, ch = cw * 0.75, small = innerWidth < 1181;
      const p = clamp(-gr.getBoundingClientRect().top / H, 0, 4);
      const g = smooth(0.18, 0.72, p), iso = smooth(1.18, 1.70, p), flip = smooth(1.95, 2.55, p), settle = smooth(2.15, 2.6, p);
      inkP = smooth(1.9, 2.6, p);
      // auto-rotation slows to a stop as the field gathers; the nearest card is latched on the way in
      rot += 0.15 * dt * (1 - g);
      if (g <= 0) latch = null; else if (latch === null) latch = Math.round(rot);
      const rEff = latch === null ? rot : lerp(rot, latch, g);
      const sel = latch === null ? -1 : ((latch % N) + N) % N;
      // pointer tilt (eased), fades out once the deck forms
      const kf = 1 - Math.exp(-4 * dt); tiltX += (tx - tiltX) * kf; tiltY += (ty - tiltY) * kf;
      const tw = 1 - g;
      rig.style.transform = `rotateX(${(-tiltY * 4 * tw).toFixed(2)}deg) rotateY(${(tiltX * 4 * tw).toFixed(2)}deg)`;
      const R = cw * (small ? 1.25 : 1.6), yStep = ch * 0.62;
      grCards.forEach((c, i) => {
        const d = wrap(i - rEff), a = d * 0.65, ad = Math.abs(d);
        // spiral
        const sx = Math.sin(a) * R, sz = (Math.cos(a) - 1) * R, sy = d * yStep;
        const face = (Math.cos(a) + 1) / 2;
        // deck
        const dx = d * 3, dy = -Math.min(ad, 6) * 5, dz = -ad * 18, drz = d * 1.6;
        const x = lerp(sx, dx, g), z = lerp(sz, dz, g);
        let y = lerp(sy, dy, g), ry = lerp(a * 57.2958, 0, g), rz = lerp(0, drz, g);
        let op = lerp(clamp(0.25 + 0.75 * face) * (1 - smooth(5.2, 7.5, ad)), ad > 7 ? 0 : 1, g);
        let sc;
        const isSel = i === sel;
        if (isSel) {
          sc = lerp(1, 1.35, iso) * lerp(1, 0.86, settle);
          rz = lerp(rz, 0, iso);
          y += settle * (small ? -0.21 * H : -0.02 * H);
          ry += 180 * flip;
        } else {
          sc = 1 - iso; if (iso > 0.999) op = 0;
        }
        c.classList.toggle('is-sel', isSel && flip > 0);
        c.classList.toggle('is-flip', isSel && flip > 0);
        // opacity < 1 flattens preserve-3d, so leave it unset whenever the card is fully opaque (needed for the flip)
        c.style.opacity = op >= 0.999 ? '' : op.toFixed(3);
        c.style.zIndex = isSel ? 100 : Math.round(50 - ad);
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      });
      // title: fades and shrinks over the first third of a viewport
      const tp = smooth(0, 0.33, p);
      grTitle.style.opacity = (1 - tp).toFixed(3);
      grTitle.style.transform = `translateY(${(-0.18 * p * H).toFixed(1)}px) scale(${lerp(1, 0.38, tp).toFixed(4)})`;
      // ink + closing figure
      if (inkP !== inkDrawn || (inkP > 0 && inkP < 1)) { drawInk(now / 1000); inkDrawn = inkP; }
      const cIn = smooth(2.4, 2.75, p);
      techCenter.style.opacity = cIn.toFixed(3);
      techCenter.style.transform = `translateY(${(30 * (1 - cIn)).toFixed(1)}px)`;
      grRaf = grVisible ? requestAnimationFrame(frame) : 0;
    };
    new IntersectionObserver(([e]) => { grVisible = e.isIntersecting; if (grVisible && !grRaf) { last = performance.now(); grRaf = requestAnimationFrame(frame); } }).observe(gr);
    frame(performance.now());
  }

  /* =================== FOOTPRINT · map (ViV pointer pan) =================== */
  const map = $('[data-map]'), pan = $('[data-pan]'), mcan = $('.geo__canvas'), ov = $('.geo__ov'), glist = $('.geo__list'), gcard = $('[data-geo-card]');
  const C = ARC.countries; let gSel = 0, dotsIn = reduced ? 1 : 0, proj = null;
  const fmt = (tz, s) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', ...(s ? { second: '2-digit' } : {}), hour12: false }).format(new Date());
  const offs = (tz) => { const m = (new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName') || {}).value || ''; const r = m.match(/GMT([+-])(\d+)(?::(\d+))?/); return r ? `UTC${r[1]}${r[2].padStart(2, '0')}:${(r[3] || '00').padStart(2, '0')}` : 'UTC'; };
  glist.innerHTML = C.map((c, i) => `<li><button type="button" aria-pressed="${i === 0}" data-g="${i}"><span class="n"><i class="dot ${c.office ? 'o' : ''}"></i>${c.name}</span><span class="t" data-t="${i}"></span>${c.hub ? `<span class="h">${c.hub}</span>` : ''}</button></li>`).join('');
  const renderCard = () => {
    const c = C[gSel];
    gcard.innerHTML = `<p class="ck">${c.office ? (c.hub || 'Office') : 'Projects and clients'}</p><p class="cn">${c.name}</p><p class="ct" data-ct>${fmt(c.tz, true)}</p><p class="cz">Local time · ${offs(c.tz)}</p><p class="cx">${c.note}</p>${c.office ? `<address><b>${c.office.entity}</b>${c.office.lines.join('<br>')}</address>` : ''}`;
  };
  const tickTimes = () => { $$('[data-t]', glist).forEach((el) => (el.textContent = fmt(C[+el.dataset.t].tz))); const ct = $('[data-ct]', gcard); if (ct) ct.textContent = fmt(C[gSel].tz, true); };
  renderCard(); tickTimes(); setInterval(tickTimes, 1000);
  const drawMap = () => {
    const dots = window.WORLD_DOTS; if (!dots) return;
    const W = pan.clientWidth, H = pan.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    mcan.width = W * dpr; mcan.height = H * dpr;
    const ctx = mcan.getContext('2d'); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, H);
    const lon0 = -128, lon1 = 152, lat0 = 66, lat1 = -40, s = Math.min(W / (lon1 - lon0), H / (lat0 - lat1));
    const ox = (W - s * (lon1 - lon0)) / 2, oy = (H - s * (lat0 - lat1)) / 2;
    proj = (lon, lat) => [ox + (lon - lon0) * s, oy + (lat0 - lat) * s];
    const sel = C[gSel].id, r = Math.max(1.1, s * 0.55);
    for (const [lon, lat, c] of dots) {
      if (lon < lon0 - 2 || lon > lon1 + 2) continue;
      const reveal = clamp((dotsIn * 1.25 - (lon - lon0) / (lon1 - lon0)) * 4);
      if (reveal <= 0) continue;
      const [x, y] = proj(lon, lat);
      ctx.globalAlpha = reveal;
      ctx.fillStyle = c ? (c === sel ? '#fe9732' : (c === 'india' || c === 'uae') ? 'rgba(254,151,50,.75)' : '#ffffff') : 'rgba(153,192,249,.42)';
      ctx.beginPath(); ctx.arc(x, y, c ? r * 1.05 : r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // overlay: arcs from the head office, markers, selected label
    const hq = proj(C[0].lon, C[0].lat);
    const arcs = [1, 4].map((k) => { const p = proj(C[k].lon, C[k].lat), mx = (hq[0] + p[0]) / 2, my = Math.min(hq[1], p[1]) - Math.abs(hq[0] - p[0]) * 0.22; return `<path d="M${hq[0]} ${hq[1]} Q${mx} ${my} ${p[0]} ${p[1]}" fill="none" stroke="#fe9732" stroke-width="1.6" stroke-dasharray="4 6" class="geo-arc"/>`; }).join('');
    const marks = C.map((c, i) => { const [x, y] = proj(c.lon, c.lat), on = i === gSel; return `<g transform="translate(${x} ${y})" data-mk="${i}" style="cursor:pointer">${c.office ? `<circle r="${on ? 16 : 11}" fill="none" stroke="#fe9732" stroke-width="1.5" class="geo-pulse"/>` : ''}<circle r="${on ? 7 : 5}" fill="${c.office ? '#fe9732' : '#fff'}" stroke="#fff" stroke-width="2"/>${on ? `<text x="14" y="4">${c.name}</text>` : ''}</g>`; }).join('');
    ov.setAttribute('viewBox', `0 0 ${W} ${H}`);
    ov.innerHTML = `<style>.geo-arc{animation:arcDash 2.4s linear infinite}@keyframes arcDash{to{stroke-dashoffset:-20}}.geo-pulse{transform-box:fill-box;transform-origin:center;animation:gp 2s ease-out infinite}@keyframes gp{from{opacity:.9;transform:scale(.6)}to{opacity:0;transform:scale(1.8)}}</style>${dotsIn > 0.8 ? arcs : ''}${marks}`;
    $$('[data-mk]', ov).forEach((g) => g.addEventListener('click', () => selectG(+g.dataset.mk)));
  };
  // ViV pointer pan: target from the pointer, else centre the selected country; currentX += 0.05 × (target − current)
  let panX = 0, panTarget = 0, panHover = false, panRaf = 0;
  const overflow = () => pan.clientWidth - map.clientWidth;
  const followSel = () => { if (!proj) return; const [x] = proj(C[gSel].lon, C[gSel].lat); const ov_ = overflow(); panTarget = clamp(map.clientWidth / 2 - x - (-ov_ / 2), -ov_ / 2, ov_ / 2); };
  const panLoop = () => { panX += 0.05 * (panTarget - panX); pan.style.transform = `translateX(${panX}px)`; panRaf = Math.abs(panTarget - panX) > 0.3 ? requestAnimationFrame(panLoop) : 0; };
  const kickPan = () => { if (!panRaf && !reduced) panRaf = requestAnimationFrame(panLoop); };
  map.addEventListener('mousemove', (e) => { const r = map.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width; panHover = true; const o = overflow(); panTarget = o / 2 - o * nx; kickPan(); });
  map.addEventListener('mouseleave', () => { panHover = false; followSel(); kickPan(); });
  const selectG = (i) => { gSel = i; $$('button', glist).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); renderCard(); drawMap(); if (!panHover) { followSel(); kickPan(); } };
  glist.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) selectG(+b.dataset.g); });
  const startMap = () => {
    drawMap(); followSel(); panX = panTarget; pan.style.transform = `translateX(${panX}px)`;
    if (reduced) return;
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const f = (t) => { dotsIn = clamp((t - t0) / 1800); drawMap(); if (dotsIn < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: 0.35 }).observe(map);
  };
  if (window.WORLD_DOTS) startMap(); else addEventListener('load', startMap);
  addEventListener('resize', () => { drawMap(); followSel(); });

  /* =================== SUSTAINABILITY =================== */
  if (hasGsap && !reduced) {
    const media = $('[data-sus]');
    gsap.fromTo(media, { clipPath: 'inset(8% 6% 0% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#sustainability', start: 'top bottom', end: 'top 15%', scrub: true } });
    gsap.fromTo($('img', media), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#sustainability', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* =================== TRUST · certifications, empanelments, recognition =================== */
  const tabs = $$('.tabs [data-tab]'), pill = $('.tabs__pill'), rows = $('[data-rows]'), tstage = $('[data-tstage]');
  let tCat = 'cert';
  const movePill = () => { const b = tabs.find((t) => t.dataset.tab === tCat); pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`; };
  const showItem = (i) => {
    const it = ARC.trust[tCat][i];
    $$('button', rows).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    let inner;
    if (tCat === 'cert') inner = it.img.map((s) => `<img class="doc" src="${s}" alt="${it.t} certificate">`).join('') + `<p class="cap">${it.d} · ${it.h}</p>`;
    else if (tCat === 'emp') inner = `<div class="seal"><img src="${it.logo}" alt="${it.h}"></div><p class="cap">${it.h}</p>`;
    else if (it.img) inner = `<img class="ph" src="${it.img[0]}" alt="${it.t}"><p class="cap">${it.t} · ${it.h}</p>`;
    else if (it.logo) inner = `<div class="seal"><img src="${it.logo}" alt="${it.d}"></div><p class="cap">${it.t} · ${it.h}</p>`;
    else inner = ARC.trust.trophies.map((s) => `<img class="doc" src="${s}" alt="">`).join('') + `<p class="cap">Awards received by Arcedo Systems · selected trophies and plaques</p>`;
    const st = document.createElement('div'); st.className = 'st'; st.innerHTML = inner;
    tstage.appendChild(st); while (tstage.children.length > 2) tstage.firstElementChild.remove();
  };
  const renderTab = () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tCat))); movePill();
    rows.innerHTML = ARC.trust[tCat].map((it, i) => `<li style="--i:${i}"><button type="button" aria-pressed="false" data-ti="${i}"><span class="tt">${it.t}</span><span class="td">${it.d}</span><span class="th">${it.h}</span></button></li>`).join('');
    showItem(0);
  };
  rows.addEventListener('click', (e) => { const b = e.target.closest('[data-ti]'); if (b) showItem(+b.dataset.ti); });
  rows.addEventListener('mouseover', (e) => { const b = e.target.closest('[data-ti]'); if (b && matchMedia('(hover:hover)').matches && b.getAttribute('aria-pressed') !== 'true') showItem(+b.dataset.ti); });
  tabs.forEach((t) => t.addEventListener('click', () => { tCat = t.dataset.tab; renderTab(); }));
  renderTab(); addEventListener('resize', movePill); document.fonts && document.fonts.ready.then(movePill);
  const clients = $('[data-clients]');
  const tiles = ARC.clients.map((id) => `<span><img src="site/logos/${id}.webp" alt="" loading="lazy"></span>`).join('');
  clients.innerHTML = tiles + tiles;

  /* =================== FINAL SCENE (ViV) =================== */
  const gal = $('[data-gallery]');
  const pics = ARC.gallery;
  gal.innerHTML = [0, 1, 2, 3, 4].map((c) => `<div class="fin__col">${[0, 1, 2, 3].map((r) => `<figure><img src="site/img/${pics[(c * 4 + r) % pics.length]}.webp" alt="" loading="lazy"></figure>`).join('')}</div>`).join('');
  if (hasGsap && !reduced) {
    const cols = $$('.fin__col', gal), durs = [0.5, 0.8, 0.2, 0.3, 0.6];
    const qs = cols.map((c, i) => gsap.quickTo(c, 'y', { duration: durs[i], ease: 'power3' }));
    ScrollTrigger.create({ trigger: '#contact', start: 'top bottom', end: 'bottom top', onUpdate: (s) => { const off = -s.progress * innerHeight * 0.35; qs.forEach((q) => q(off)); } });
    // pointer pan across the oversized gallery (desktop)
    if (desktop()) {
      let gx = 0, gt = 0, gr = 0;
      const loop = () => { gx += 0.05 * (gt - gx); gal.style.transform = `translateX(${gx}px)`; gr = Math.abs(gt - gx) > 0.3 ? requestAnimationFrame(loop) : 0; };
      const sec = $('#contact');
      sec.addEventListener('mousemove', (e) => { const o = gal.offsetWidth - innerWidth; gt = o / 2 - o * (e.clientX / innerWidth); if (!gr) gr = requestAnimationFrame(loop); });
      sec.addEventListener('mouseleave', () => { gt = 0; if (!gr) gr = requestAnimationFrame(loop); });
    }
    // character reveal, scrubbed (opacity 0, scale .6, random ±20° → settled)
    const title = $('[data-chars]'), words = title.textContent.trim().split(' ');
    title.setAttribute('aria-label', title.textContent.trim());
    title.innerHTML = words.map((w, i) => `<span class="w${i >= words.length - 4 ? ' w--acc' : ''}" aria-hidden="true">${[...w].map((ch) => `<span class="c">${ch}</span>`).join('')}</span>`).join(' ');
    const chars = $$('.c', title);
    gsap.fromTo(chars, { opacity: 0, scale: 0.6, rotation: () => gsap.utils.random(-20, 20) }, { opacity: 1, scale: 1, rotation: 0, ease: 'power4.out', stagger: 0.03, scrollTrigger: { trigger: title, start: 'top bottom', end: 'bottom 30%', scrub: true } });
  }

  if (hasGsap) { document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => { measurePieces(); ScrollTrigger.refresh(); }); }
})();
