(() => {
  'use strict';

  // Midnight in the visitor's own time zone: 1 January 2027, 12:00 AM
  const TARGET = new Date(2027, 0, 1, 0, 0, 0).getTime();

  const VERSES = [
    ['For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.', 'Jeremiah 29:11'],
    ['For unto us a child is born, unto us a son is given.', 'Isaiah 9:6'],
    ['Behold, I make all things new.', 'Revelation 21:5'],
    ['This is the day which the Lord hath made; we will rejoice and be glad in it.', 'Psalm 118:24'],
    ['Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.', '2 Corinthians 5:17'],
    ['So teach us to number our days, that we may apply our hearts unto wisdom.', 'Psalm 90:12'],
    ['His compassions fail not. They are new every morning: great is thy faithfulness.', 'Lamentations 3:22–23'],
    ['For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', 'John 3:16'],
    ['I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.', 'John 8:12'],
    ['Jesus Christ the same yesterday, and to day, and for ever.', 'Hebrews 13:8'],
    ['The Lord bless thee, and keep thee: the Lord make his face shine upon thee, and be gracious unto thee.', 'Numbers 6:24–25'],
  ];

  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  /* ---------- The desk: your artwork, with live pages on top ---------- */
  const scene = $('scene'), sc = scene.getContext('2d');
  const fx = $('fx'), fc = fx.getContext('2d');
  const AW = 1672, AH = 941; // size of the artwork
  const load = src => Object.assign(new Image(), { src });
  const room = load('assets/room.jpg'), rings = load('assets/rings.png');

  // corners of the four pages: top-left, top-right, bottom-right, bottom-left
  const PAGES = [
    [[368, 240], [608, 232], [652, 498], [420, 511]],
    [[624, 229], [826, 224], [878, 485], [655, 497]],
    [[862, 221], [1075, 215], [1133, 468], [908, 482]],
    [[1108, 204], [1322, 193], [1398, 420], [1170, 465]],
  ].map((quad, i) => ({ quad, paper: load(`assets/page${i}.jpg`), label: '', value: '', old: null, start: 0 }));

  let W, H, scale, ox, oy;
  function resize() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    for (const c of [scene, fx]) {
      c.width = W * r; c.height = H * r;
      c.getContext('2d').setTransform(r, 0, 0, r, 0, 0);
    }
    // fit the whole picture; on tall phones, stay close to the calendar
    scale = Math.max(Math.min(W / AW, H / AH), Math.min(W / 1180, H / AH));
    ox = W / 2 - (scale * AW > W + 1 ? 885 : AW / 2) * scale;
    oy = H / 2 - AH / 2 * scale;
  }

  // the writing for one page, drawn flat and then bent onto the paper
  function sheet(label, value, paper) {
    const c = document.createElement('canvas');
    c.width = 240; c.height = 270;
    const g = c.getContext('2d');
    if (paper) g.drawImage(paper, 0, 0);
    g.fillStyle = '#1f171b'; g.textAlign = 'center';
    g.font = '500 27px Garamond, Georgia, serif'; g.fillText(label, 120, 55);
    g.font = `700 ${value.length > 3 ? 82 : 150}px Garamond, Georgia, serif`;
    g.fillText(value, 120, 204, 205);
    return c;
  }

  // draws one textured triangle
  function triangle(img, s, d) {
    const [[x0, y0], [x1, y1], [x2, y2]] = s, [[u0, v0], [u1, v1], [u2, v2]] = d;
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den;
    const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den, e = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
    const mx = (u0 + u1 + u2) / 3, my = (v0 + v1 + v2) / 3;
    sc.save(); sc.beginPath();
    for (const [u, v] of d) { const n = Math.hypot(u - mx, v - my) || 1; sc.lineTo(u + (u - mx) / n * .9, v + (v - my) / n * .9); }
    sc.clip();
    sc.transform(a, b, c, e, u0 - a * x0 - c * y0, v0 - b * x0 - e * y0);
    sc.drawImage(img, 0, 0);
    sc.restore();
  }

  // lays a sheet on its page; p is how far it has turned (0 to 1)
  function drape(img, [tl, tr, br, bl], p) {
    const COLS = 6, ROWS = 10;
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const turn = Math.PI * .99 * p * p * (3 - 2 * p), bend = Math.sin(p * Math.PI) * 1.1;
    const rows = [];
    let along = 0, lift = 0;
    for (let j = 0; j <= ROWS; j++) {
      if (j) {
        const angle = turn + bend * (.5 - j / ROWS);
        along += Math.cos(angle) / ROWS; lift += Math.sin(angle) / ROWS;
      }
      rows.push(Array.from({ length: COLS + 1 }, (_, i) => {
        const u = i / COLS, top = mix(tl, tr, u), bottom = mix(bl, br, u);
        const reach = along < 0 ? along * .3 : along;
        const x = top[0] + (bottom[0] - top[0]) * reach, y = top[1] + (bottom[1] - top[1]) * reach - lift * 30;
        const mid = (tl[0] + tr[0]) / 2;
        return [mid + (x - mid) * (1 + lift * .16), y];
      }));
    }
    const src = (i, j) => [i * img.width / COLS, j * img.height / ROWS];
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const s = [src(i, j), src(i + 1, j), src(i + 1, j + 1), src(i, j + 1)];
        const d = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]];
        triangle(img, [s[0], s[1], s[2]], [d[0], d[1], d[2]]);
        triangle(img, [s[0], s[2], s[3]], [d[0], d[2], d[3]]);
      }
    }
    // shading, and the plain back of the paper once it passes over the rings
    if (p > 0) {
      sc.beginPath();
      rows[0].forEach(q => sc.lineTo(...q));
      rows.forEach(row => sc.lineTo(...row[COLS]));
      [...rows[ROWS]].reverse().forEach(q => sc.lineTo(...q));
      [...rows].reverse().forEach(row => sc.lineTo(...row[0]));
      sc.fillStyle = turn > Math.PI / 2 ? '#c9a48c' : `rgba(60,28,30,${Math.sin(turn) * .34})`;
      sc.fill();
      sc.strokeStyle = 'rgba(58,34,38,.7)'; sc.lineWidth = 1.5; sc.stroke();
    }
  }

  function setPage(i, label, value) {
    const page = PAGES[i];
    if (page.label === label && page.value === value) return;
    if (page.value !== '' && !reduced && !document.hidden) { page.old = [page.label, page.value]; page.start = performance.now(); }
    page.label = label; page.value = value;
  }

  // greedy line wrapping for the verse written under the pages
  function wrap(text, width, size) {
    sc.font = `500 ${size}px Garamond, Georgia, serif`;
    const lines = [''];
    for (const word of text.split(' ')) {
      const tried = (lines[lines.length - 1] + ' ' + word).trim();
      if (sc.measureText(tried).width <= width) lines[lines.length - 1] = tried;
      else lines.push(word);
    }
    return lines;
  }

  function writeVerse() {
    const [text, ref] = celebrating ? ['Happy New Year! Jesus has turned 2026 years old.', 'Glory to God in the highest'] : VERSES[verseIndex];
    let size = celebrating ? 54 : 37, lines = wrap(text, 700, size);
    while (lines.length > 3) lines = wrap(text, 700, size -= 2);
    sc.save();
    sc.translate(925, 614); sc.rotate(-.026);
    sc.fillStyle = '#231a1c'; sc.textAlign = 'center';
    sc.globalAlpha = celebrating ? 1 : Math.min(elapsed / 900, 1);
    const gap = size * 1.22, top = -12 - (lines.length - 1) * gap / 2 - 14;
    lines.forEach((line, i) => sc.fillText(line, (1 - i) * 8, top + i * gap));
    sc.font = '500 30px Garamond, Georgia, serif';
    const y = top + lines.length * gap + 8;
    sc.fillText(ref, 14, y);
    const half = sc.measureText(ref).width / 2 + 18;
    sc.fillRect(14 - half - 60, y - 9, 60, 1.5); sc.fillRect(14 + half, y - 9, 60, 1.5);
    sc.restore();
  }

  function paint(now) {
    sc.fillStyle = '#140f1c'; sc.fillRect(0, 0, W, H);
    if (!room.complete) return;
    // soft copy of the artwork fills any space around it
    const cover = Math.max(W / AW, H / AH);
    sc.save(); sc.globalAlpha = .35; sc.drawImage(room, (W - AW * cover) / 2, (H - AH * cover) / 2, AW * cover, AH * cover); sc.restore();
    sc.save();
    sc.translate(ox, oy); sc.scale(scale, scale);
    sc.drawImage(room, 0, 0);
    // twinkling stars in the window and a breathing lamp glow
    sc.fillStyle = '#fff';
    [[140, 45], [262, 30], [430, 62], [498, 61], [575, 36], [605, 88], [668, 25]].forEach(([x, y], i) => {
      sc.globalAlpha = .5 + .5 * Math.sin(now / 700 + i * 2);
      sc.beginPath(); sc.arc(x, y, 2.6, 0, TAU); sc.fill();
    });
    sc.globalAlpha = 1;
    const glow = sc.createRadialGradient(1455, 120, 10, 1455, 120, 260);
    glow.addColorStop(0, `rgba(255,190,100,${.16 + .03 * Math.sin(now / 900)})`); glow.addColorStop(1, 'rgba(255,190,100,0)');
    sc.fillStyle = glow; sc.fillRect(1195, 0, 477, 380);
    writeVerse();
    for (const page of PAGES) {
      const p = page.old ? (now - page.start) / 700 : 1;
      drape(sheet(page.label, page.value), page.quad, 0);
      if (p < 1) {
        const paper = page.paper.complete ? page.paper : null;
        sc.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
        drape(sheet(...page.old, paper), page.quad, Math.max(p, 0));
        sc.globalAlpha = 1;
      } else page.old = null;
    }
    sc.drawImage(rings, 0, 0);
    sc.restore();
  }

  /* ---------- Confetti and fireworks ---------- */
  const COLORS = ['#ffd166', '#fff3d0', '#ef476f', '#4cc9f0', '#80ed99', '#b388ff', '#ff9f43'];
  let confetti = [], sparks = [];
  const pick = () => COLORS[Math.random() * COLORS.length | 0];

  function cannon(x, y, angle, count) {
    for (let i = 0; i < count; i++) {
      const a = angle + rand(-.45, .45), v = rand(6, 19) * Math.sqrt(H / 800);
      confetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: rand(6, 12), h: rand(4, 8), rot: rand(0, TAU), vr: rand(-.2, .2), flip: rand(0, TAU), c: pick(), cross: Math.random() < .08 });
    }
  }
  const drizzle = () => confetti.push({ x: rand(0, W), y: -15, vx: rand(-1, 1), vy: rand(1, 3), w: rand(6, 11), h: rand(4, 7), rot: rand(0, TAU), vr: rand(-.1, .1), flip: rand(0, TAU), c: pick(), cross: Math.random() < .08 });

  function firework() {
    const x = rand(W * .08, W * .92), y = rand(H * .08, H * .45), c = pick();
    for (let i = 0; i < 70; i++) {
      const a = i / 70 * TAU, v = rand(2, 5);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c });
    }
  }

  function effects(k) {
    fc.clearRect(0, 0, W, H);
    for (const p of sparks) {
      p.x += p.vx * k; p.y += p.vy * k; p.vy += .045 * k; p.vx *= .98 ** k; p.vy *= .98 ** k; p.life -= .014 * k;
      fc.globalAlpha = Math.max(p.life, 0); fc.strokeStyle = p.c; fc.lineWidth = 2;
      fc.beginPath(); fc.moveTo(p.x, p.y); fc.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); fc.stroke();
    }
    fc.globalAlpha = 1;
    for (const p of confetti) {
      p.vx *= .97 ** k; p.vy = Math.min(p.vy * .985 ** k + .28 * k, 3.2 + p.w / 6);
      p.flip += .12 * k; p.rot += p.vr * k;
      p.x += (p.vx + Math.sin(p.flip * .6)) * k; p.y += p.vy * k;
      fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot); fc.scale(1, Math.cos(p.flip));
      fc.fillStyle = p.c;
      if (p.cross) { fc.fillStyle = '#ffe3a1'; fc.fillRect(-2, -8, 4, 18); fc.fillRect(-7, -4, 14, 4); }
      else fc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      fc.restore();
    }
    sparks = sparks.filter(p => p.life > 0);
    confetti = confetti.filter(p => p.y < H + 30);
  }

  /* ---------- Verses ---------- */
  let verseIndex = 0, duration = 0, elapsed = 0, turnTimer;
  let celebrating = false, large = false, previewEnd = 0, shows = [], phaseTimer;

  // generous reading time: longer verses stay longer (20 to 35 seconds)
  const readingTime = text => Math.min(35, Math.max(20, 8 + text.split(' ').length)) * 1000;

  function fillLarge() {
    const [text, ref] = VERSES[verseIndex];
    $('big-verse').textContent = `“${text}”`;
    $('big-ref').textContent = ref;
    document.querySelector('.head').hidden = !celebrating;
  }
  function turnTo(index) {
    verseIndex = (index + VERSES.length) % VERSES.length;
    duration = readingTime(VERSES[verseIndex][0]); elapsed = 0;
    if (!large) return;
    clearTimeout(turnTimer);
    const page = $('page');
    page.classList.add('turning');
    turnTimer = setTimeout(() => {
      fillLarge();
      page.classList.replace('turning', 'landing');
      void page.offsetWidth;
      page.classList.remove('landing');
    }, 700);
  }
  function showLarge(on) {
    large = on;
    clearTimeout(turnTimer);
    $('page').classList.remove('turning', 'landing');
    if (on) { fillLarge(); elapsed = 0; }
    $('big').hidden = !on;
  }
  // verses move on by themselves
  function runVerses(ms) {
    if (celebrating && !large) return;
    elapsed += ms;
    if (elapsed >= duration) turnTo(verseIndex + 1);
  }

  /* ---------- Countdown and celebration ---------- */
  function stopShows() {
    shows.forEach(id => { clearTimeout(id); clearInterval(id); });
    shows = []; clearTimeout(phaseTimer);
  }
  // after the greeting, large verses with a calm background
  function startReading() {
    stopShows();
    showLarge(true);
  }
  function celebrate() {
    celebrating = true;
    showLarge(false);
    ['2', '0', '2', '7'].forEach((n, i) => setTimeout(() => celebrating && setPage(i, ['HAPPY', 'NEW', 'YEAR', '✦'][i], n), i * 220));
    verseIndex = 0; duration = readingTime(VERSES[0][0]); elapsed = 0;
    phaseTimer = setTimeout(startReading, 25000);
    if (reduced) return;
    const volley = () => { cannon(0, H, -1.15, 170); cannon(W, H, -1.99, 170); };
    volley(); firework();
    shows = [setTimeout(volley, 1200), setTimeout(volley, 2600), setTimeout(volley, 10000),
      setInterval(firework, 900), setInterval(() => { for (let i = 0; i < 6; i++) drizzle(); }, 200)];
  }
  function keepVigil() {
    celebrating = false; previewEnd = 0;
    stopShows(); showLarge(false);
    confetti = []; sparks = [];
    verseIndex = 0; duration = readingTime(VERSES[0][0]); elapsed = 0;
    tick();
  }
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    if (celebrating) return;
    const left = Math.ceil(((previewEnd || TARGET) - Date.now()) / 1000);
    if (left <= 0) return celebrate();
    setPage(0, 'DAYS', pad(Math.floor(left / 86400)));
    setPage(1, 'HOURS', pad(Math.floor(left / 3600) % 24));
    setPage(2, 'MINUTES', pad(Math.floor(left / 60) % 60));
    setPage(3, 'SECONDS', pad(left % 60));
  }
  // rehearsal for the organiser: P plays a ten-second countdown, or goes back
  function rehearse() {
    if (celebrating) return keepVigil();
    previewEnd = Date.now() + 10000;
    tick();
  }

  /* ---------- Full screen for projectors ---------- */
  const root = document.documentElement;
  const inFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  let noteTimer, idleTimer, wakeLock;
  function note(text) {
    $('note').textContent = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => $('note').textContent = '', 6000);
  }
  async function keepAwake() {
    try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* not available here */ }
  }
  async function toggleFull() {
    try {
      if (inFull()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        keepAwake();
      }
    } catch (e) {
      note('Full screen is blocked here. Open index.html in your browser, or press F11.');
    }
  }
  $('full').addEventListener('click', toggleFull);
  for (const type of ['fullscreenchange', 'webkitfullscreenchange']) {
    document.addEventListener(type, () => $('full').title = inFull() ? 'Exit full screen' : 'Full screen');
  }
  document.addEventListener('visibilitychange', () => { if (inFull() && !document.hidden) keepAwake(); });

  // hide the buttons and cursor when nothing is touched
  function wakeControls() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      document.activeElement?.blur();
      document.body.classList.add('idle');
    }, 4000);
  }
  for (const type of ['mousemove', 'pointerdown', 'keydown']) addEventListener(type, wakeControls);

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'f' || e.key === 'F') toggleFull();
    else if (e.key === 'p' || e.key === 'P') rehearse();
  });

  /* ---------- Go ---------- */
  let last = performance.now();
  function frame(now) {
    const ms = Math.min(Math.max(now - last, 0), 1000);
    last = now;
    runVerses(ms);
    paint(now);
    effects(Math.min(ms / 16.67, 3));
    requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  resize();
  duration = readingTime(VERSES[0][0]);
  wakeControls();
  tick();
  setInterval(tick, 200);
  requestAnimationFrame(frame);
})();
