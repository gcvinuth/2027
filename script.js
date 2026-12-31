(() => {
  "use strict";

  // Target: Midnight Jan 1, 2027 (local time)
  const TARGET_YEAR = 2027;
  const TARGET_DATE = new Date(TARGET_YEAR, 0, 1, 0, 0, 0, 0);

  const PRELUDE_QUOTES = [
    {
      text: "“The light shines in the darkness, and the darkness has not overcome it.”",
      author: "John 1:5"
    },
    {
      text: "“Wait for the Lord; be strong and take heart and wait for the Lord.”",
      author: "Psalm 27:14"
    },
    {
      text: "“You crown the year with your bounty, and your carts overflow with abundance.”",
      author: "Psalm 65:11"
    },
    {
      text: "“Be still, and know that I am God.”",
      author: "Psalm 46:10"
    }
  ];

  const CELEBRATION_QUOTES = [
    {
      text: "“For to us a child is born, to us a son is given… And He will be called Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace.”",
      author: "Isaiah 9:6"
    },
    {
      text: "“The steadfast love of the Lord never ceases; His mercies never come to an end; they are new every morning.”",
      author: "Lamentations 3:22–23"
    },
    {
      text: "“I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.”",
      author: "John 8:12"
    },
    {
      text: "“Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!”",
      author: "2 Corinthians 5:17"
    },
    {
      text: "“For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.”",
      author: "Jeremiah 29:11"
    },
    {
      text: "“The Lord bless you and keep you; the Lord make His face shine on you and be gracious to you.”",
      author: "Numbers 6:24–25"
    },
    {
      text: "“Jesus Christ is the same yesterday and today and forever.”",
      author: "Hebrews 13:8"
    }
  ];

  const QUOTE_DURATION_MS = 7500;

  // DOM References
  const body = document.body;
  const countdownPanel = document.getElementById("countdownPanel");
  const celebrationPanel = document.getElementById("celebrationPanel");
  const lightBloom = document.getElementById("lightBloom");

  const daysCard = document.getElementById("daysCard");
  const daysSep = document.getElementById("daysSep");
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const preludeQuoteEl = document.getElementById("preludeQuote");
  const targetCaption = document.getElementById("targetCaption");

  const quoteFrame = document.getElementById("quoteFrame");
  const celebrationQuoteText = document.getElementById("celebrationQuoteText");
  const celebrationQuoteAuthor = document.getElementById("celebrationQuoteAuthor");
  const quoteDots = document.getElementById("quoteDots");
  const quoteProgress = document.getElementById("quoteProgress");
  const prevQuoteBtn = document.getElementById("prevQuoteBtn");
  const nextQuoteBtn = document.getElementById("nextQuoteBtn");

  const burstBtn = document.getElementById("burstBtn");
  const backToTimerBtn = document.getElementById("backToTimerBtn");
  const previewBtn = document.getElementById("previewBtn");
  const previewLabel = document.getElementById("previewLabel");
  const soundToggle = document.getElementById("soundToggle");
  const soundIcon = document.getElementById("soundIcon");
  const soundLabel = document.getElementById("soundLabel");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  // State
  let isCelebrating = false;
  let isPreviewMode = false;
  let soundEnabled = false;
  let audioCtx = null;

  let lastSec = null;
  let preludeIndex = 0;
  let quoteIndex = 0;
  let quoteTimerStart = 0;
  let quoteAutoPaused = false;
  let celebrationLoopId = null;

  // Format readable local target caption
  try {
    const formatted = TARGET_DATE.toLocaleString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
    targetCaption.textContent = `Until ${formatted} (Local Time)`;
  } catch {
    targetCaption.textContent = "Until 12:00 AM · January 1, 2027";
  }

  // ===== Build Intricate Astrolabe SVG Details =====
  function buildAstrolabeDetails() {
    const outerTicks = document.getElementById("outerTicks");
    const rosePetals = document.getElementById("rosePetals");
    const NS = "http://www.w3.org/2000/svg";

    // 72 clockwork degree ticks
    for (let i = 0; i < 72; i++) {
      const angle = (i * 5 * Math.PI) / 180;
      const isMajor = i % 6 === 0;
      const r1 = isMajor ? 314 : 322;
      const r2 = isMajor ? 334 : 330;
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", (400 + Math.cos(angle) * r1).toFixed(2));
      line.setAttribute("y1", (400 + Math.sin(angle) * r1).toFixed(2));
      line.setAttribute("x2", (400 + Math.cos(angle) * r2).toFixed(2));
      line.setAttribute("y2", (400 + Math.sin(angle) * r2).toFixed(2));
      line.setAttribute("stroke", isMajor ? "#f7e2a4" : "#c99b42");
      line.setAttribute("stroke-width", isMajor ? "1.3" : "0.7");
      line.setAttribute("opacity", isMajor ? "0.8" : "0.42");
      outerTicks.appendChild(line);

      if (isMajor) {
        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", (400 + Math.cos(angle) * 348).toFixed(2));
        dot.setAttribute("cy", (400 + Math.sin(angle) * 348).toFixed(2));
        dot.setAttribute("r", "2.6");
        dot.setAttribute("fill", "#faeaaf");
        dot.setAttribute("opacity", "0.75");
        outerTicks.appendChild(dot);
      }
    }

    // 12 stained-glass gothic rose petals
    for (let i = 0; i < 12; i++) {
      const deg = i * 30;
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `rotate(${deg} 400 400)`);

      const petal = document.createElementNS(NS, "path");
      petal.setAttribute("d", "M 400 142 C 424 185, 426 226, 400 250 C 374 226, 376 185, 400 142 Z");
      petal.setAttribute("fill", "rgba(240, 206, 120, 0.03)");
      petal.setAttribute("stroke", "rgba(240, 206, 120, 0.34)");
      petal.setAttribute("stroke-width", "0.85");
      g.appendChild(petal);

      const arch = document.createElementNS(NS, "circle");
      arch.setAttribute("cx", "400");
      arch.setAttribute("cy", "178");
      arch.setAttribute("r", "6");
      arch.setAttribute("fill", "none");
      arch.setAttribute("stroke", "rgba(250, 234, 175, 0.38)");
      arch.setAttribute("stroke-width", "0.7");
      g.appendChild(arch);

      rosePetals.appendChild(g);
    }
  }

  // ===== Web Audio API: Gentle Sacred Chimes =====
  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playSacredBell(freq, startOffset, duration, volume = 0.08) {
    if (!soundEnabled || !audioCtx) return;
    const now = audioCtx.currentTime + startOffset;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle bell overtone
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2.002, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  function playMidnightFanfare() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    // Peaceful radiant Cmaj9 bell arpeggio
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99];
    notes.forEach((n, idx) => {
      playSacredBell(n, idx * 0.24, 3.6 - idx * 0.12, idx === 0 ? 0.09 : 0.065);
    });
    // Resonant final chime
    playSacredBell(523.25, 1.9, 4.4, 0.08);
    playSacredBell(1046.5, 1.95, 3.2, 0.035);
  }

  // ===== Canvas 1: Celestial Starfield & Golden Dust =====
  const skyCanvas = document.getElementById("skyCanvas");
  const skyCtx = skyCanvas.getContext("2d");
  let skyW = 0;
  let skyH = 0;
  let stars = [];
  let motes = [];
  let shootingStars = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyW = window.innerWidth;
    skyH = window.innerHeight;

    skyCanvas.width = Math.floor(skyW * dpr);
    skyCanvas.height = Math.floor(skyH * dpr);
    skyCanvas.style.width = `${skyW}px`;
    skyCanvas.style.height = `${skyH}px`;
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    confettiCanvas.width = Math.floor(skyW * dpr);
    confettiCanvas.height = Math.floor(skyH * dpr);
    confettiCanvas.style.width = `${skyW}px`;
    confettiCanvas.style.height = `${skyH}px`;
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSkyParticles();
  }

  function initSkyParticles() {
    const area = skyW * skyH;
    const starCount = Math.max(90, Math.min(240, Math.floor(area / 6200)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * skyH,
      r: Math.random() * 1.65 + 0.35,
      baseAlpha: Math.random() * 0.65 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 1.4 + 0.4,
      warm: Math.random() < 0.38,
      depth: Math.random() * 0.8 + 0.2
    }));

    const moteCount = Math.max(26, Math.min(68, Math.floor(area / 22000)));
    motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * skyH,
      r: Math.random() * 2.2 + 0.7,
      vy: -(Math.random() * 0.26 + 0.08),
      vx: (Math.random() - 0.5) * 0.14,
      alpha: Math.random() * 0.45 + 0.12,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function spawnShootingStar() {
    shootingStars.push({
      x: Math.random() * skyW * 0.75,
      y: Math.random() * skyH * 0.35,
      vx: 6 + Math.random() * 4,
      vy: 2.2 + Math.random() * 1.8,
      life: 0,
      maxLife: 46 + Math.random() * 24,
      len: 85 + Math.random() * 65
    });
  }

  function drawSky(time) {
    skyCtx.clearRect(0, 0, skyW, skyH);

    // Smooth parallax
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    const t = time * 0.001;

    // Stars
    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      const alpha = s.baseAlpha * twinkle;
      const sx = s.x + pointer.x * s.depth * 18;
      const sy = s.y + pointer.y * s.depth * 18;

      skyCtx.beginPath();
      skyCtx.fillStyle = s.warm
        ? `rgba(255, 232, 172, ${alpha.toFixed(3)})`
        : `rgba(222, 233, 255, ${alpha.toFixed(3)})`;
      skyCtx.arc(sx, sy, s.r, 0, Math.PI * 2);
      skyCtx.fill();

      // Occasional subtle star cross sparkle for brighter stars
      if (s.r > 1.45 && twinkle > 0.82) {
        skyCtx.strokeStyle = `rgba(255, 244, 210, ${(alpha * 0.5).toFixed(3)})`;
        skyCtx.lineWidth = 0.7;
        const arm = s.r * 3.8;
        skyCtx.beginPath();
        skyCtx.moveTo(sx - arm, sy);
        skyCtx.lineTo(sx + arm, sy);
        skyCtx.moveTo(sx, sy - arm);
        skyCtx.lineTo(sx, sy + arm);
        skyCtx.stroke();
      }
    }

    // Floating gold-leaf dust motes
    for (const m of motes) {
      m.y += m.vy * (isCelebrating ? 1.85 : 1);
      m.x += m.vx + Math.sin(t * 0.8 + m.phase) * 0.12;
      if (m.y < -10) {
        m.y = skyH + 10;
        m.x = Math.random() * skyW;
      }
      if (m.x < -10) m.x = skyW + 10;
      if (m.x > skyW + 10) m.x = -10;

      const glow = m.alpha * (0.6 + 0.4 * Math.sin(t * 1.4 + m.phase));
      const grad = skyCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.6);
      grad.addColorStop(0, `rgba(255, 236, 175, ${glow.toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 236, 175, 0)");
      skyCtx.fillStyle = grad;
      skyCtx.beginPath();
      skyCtx.arc(m.x, m.y, m.r * 3.6, 0, Math.PI * 2);
      skyCtx.fill();
    }

    // Occasional shooting star
    if (Math.random() < (isCelebrating ? 0.012 : 0.004) && shootingStars.length < 3) {
      spawnShootingStar();
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.life++;
      st.x += st.vx;
      st.y += st.vy;

      const progress = st.life / st.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.85;
      const tx = st.x - (st.vx / 10) * st.len;
      const ty = st.y - (st.vy / 10) * st.len;

      const grad = skyCtx.createLinearGradient(st.x, st.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 245, 206, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 245, 206, 0)");
      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 1.6;
      skyCtx.beginPath();
      skyCtx.moveTo(st.x, st.y);
      skyCtx.lineTo(tx, ty);
      skyCtx.stroke();

      if (st.life >= st.maxLife) {
        shootingStars.splice(i, 1);
      }
    }
  }

  // ===== Canvas 2: Sacred Confetti & Golden Bursts =====
  const confettiCanvas = document.getElementById("confettiCanvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  const CONFETTI_COLORS = [
    "#f9e49e", // bright gold leaf
    "#d8b25a", // antique gold
    "#fff8e7", // alabaster ivory
    "#e8c97a", // champagne
    "#c98474", // rose gold
    "#7ca3d4", // celestial sapphire
    "#b8882e"  // burnished bronze
  ];

  let confettiPieces = [];
  let sparkles = [];

  function spawnConfettiBurst(originX, originY, count = 90, spread = Math.PI * 2, baseAngle = -Math.PI / 2, speedMin = 4, speedMax = 13) {
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const shapeRoll = Math.random();
      const shape = shapeRoll < 0.55 ? "ribbon" : shapeRoll < 0.85 ? "rect" : "star";

      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: shape === "ribbon" ? 4 + Math.random() * 4 : 6 + Math.random() * 6,
        h: shape === "ribbon" ? 13 + Math.random() * 10 : 5 + Math.random() * 5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.06 + Math.random() * 0.14,
        gravity: 0.14 + Math.random() * 0.1,
        drag: 0.985,
        life: 0,
        maxLife: 210 + Math.random() * 150,
        shape
      });
    }
  }

  function spawnFireworkSparkles(originX, originY, count = 34) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 2.2 + Math.random() * 5.2;
      sparkles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.5 + Math.random() * 2.2,
        color: Math.random() < 0.7 ? "#fff2c2" : "#e8b959",
        life: 0,
        maxLife: 56 + Math.random() * 34
      });
    }
  }

  function launchGrandCelebrationSalvo() {
    // Center celestial burst
    spawnConfettiBurst(skyW * 0.5, skyH * 0.44, 130, Math.PI * 2, 0, 4.5, 13.5);
    spawnFireworkSparkles(skyW * 0.5, skyH * 0.42, 42);

    // Side golden cannons
    setTimeout(() => {
      spawnConfettiBurst(skyW * 0.12, skyH * 0.88, 65, Math.PI * 0.48, -Math.PI * 0.34, 8, 16);
      spawnConfettiBurst(skyW * 0.88, skyH * 0.88, 65, Math.PI * 0.48, -Math.PI * 0.66, 8, 16);
    }, 260);

    setTimeout(() => {
      spawnFireworkSparkles(skyW * 0.28, skyH * 0.32, 28);
      spawnFireworkSparkles(skyW * 0.72, skyH * 0.3, 28);
    }, 620);

    setTimeout(() => {
      spawnConfettiBurst(skyW * 0.5, -10, 75, Math.PI * 0.85, Math.PI * 0.5, 1.5, 5.5);
    }, 980);
  }

  function drawStarShape(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const a2 = a + Math.PI / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a2) * (r * 0.34), Math.sin(a2) * (r * 0.34));
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawConfetti() {
    confettiCtx.clearRect(0, 0, skyW, skyH);

    // Confetti pieces
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.life++;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx + Math.sin(p.life * 0.08 + p.tilt) * 0.55;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.tilt += p.tiltSpeed;

      const fade = p.life > p.maxLife - 50 ? Math.max(0, (p.maxLife - p.life) / 50) : 1;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.scale(Math.cos(p.tilt), 1);
      confettiCtx.globalAlpha = fade;
      confettiCtx.fillStyle = p.color;

      if (p.shape === "star") {
        drawStarShape(confettiCtx, p.w * 0.9);
      } else {
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      confettiCtx.restore();

      if (p.life >= p.maxLife || p.y > skyH + 60) {
        confettiPieces.splice(i, 1);
      }
    }

    // Golden firework sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life++;
      s.vx *= 0.96;
      s.vy = s.vy * 0.96 + 0.04;
      s.x += s.vx;
      s.y += s.vy;

      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      confettiCtx.save();
      confettiCtx.globalAlpha = alpha;
      confettiCtx.fillStyle = s.color;
      confettiCtx.shadowColor = "#ffe89e";
      confettiCtx.shadowBlur = 10;
      confettiCtx.beginPath();
      confettiCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      confettiCtx.fill();
      confettiCtx.restore();

      if (s.life >= s.maxLife) {
        sparkles.splice(i, 1);
      }
    }
  }

  // ===== Countdown Logic =====
  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    if (isCelebrating) return;

    const now = new Date();
    const diff = TARGET_DATE.getTime() - now.getTime();

    if (diff <= 0) {
      enterCelebration(false);
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      daysCard.hidden = false;
      daysSep.hidden = false;
      daysEl.textContent = pad(days);
    } else {
      daysCard.hidden = true;
      daysSep.hidden = true;
    }

    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);

    if (seconds !== lastSec) {
      lastSec = seconds;
      secondsEl.textContent = pad(seconds);
      secondsEl.classList.remove("tick");
      void secondsEl.offsetWidth;
      secondsEl.classList.add("tick");
    }
  }

  function rotatePreludeQuote() {
    if (isCelebrating) return;
    preludeQuoteEl.style.opacity = "0";
    setTimeout(() => {
      preludeIndex = (preludeIndex + 1) % PRELUDE_QUOTES.length;
      const q = PRELUDE_QUOTES[preludeIndex];
      preludeQuoteEl.querySelector(".quote-text").textContent = q.text;
      preludeQuoteEl.querySelector(".quote-source").textContent = `— ${q.author}`;
      preludeQuoteEl.style.opacity = "1";
    }, 550);
  }

  // ===== Celebration & Christian Quotes Gallery =====
  function buildQuoteDots() {
    quoteDots.innerHTML = "";
    CELEBRATION_QUOTES.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quote-dot" + (idx === quoteIndex ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", `Quote ${idx + 1}: ${q.author}`);
      btn.setAttribute("aria-selected", String(idx === quoteIndex));
      btn.addEventListener("click", () => showQuote(idx));
      quoteDots.appendChild(btn);
    });
  }

  function showQuote(index, immediate = false) {
    quoteIndex = (index + CELEBRATION_QUOTES.length) % CELEBRATION_QUOTES.length;
    const item = CELEBRATION_QUOTES[quoteIndex];

    const apply = () => {
      celebrationQuoteText.textContent = item.text;
      celebrationQuoteAuthor.textContent = `— ${item.author}`;
      quoteFrame.classList.remove("is-fading");

      const dots = quoteDots.querySelectorAll(".quote-dot");
      dots.forEach((dot, idx) => {
        const active = idx === quoteIndex;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    };

    quoteTimerStart = performance.now();
    quoteProgress.style.width = "0%";

    if (immediate) {
      apply();
    } else {
      quoteFrame.classList.add("is-fading");
      setTimeout(apply, 360);
    }
  }

  function enterCelebration(preview = false) {
    isCelebrating = true;
    isPreviewMode = preview;

    body.classList.remove("state-countdown");
    body.classList.add("state-celebration");

    countdownPanel.hidden = true;
    celebrationPanel.hidden = false;
    previewLabel.textContent = "Back to Timer";

    // Only show "Return to Countdown" button if target hasn't actually arrived yet
    backToTimerBtn.hidden = new Date().getTime() >= TARGET_DATE.getTime();

    // Bloom flash
    lightBloom.classList.remove("flash");
    void lightBloom.offsetWidth;
    lightBloom.classList.add("flash");

    buildQuoteDots();
    showQuote(0, true);
    launchGrandCelebrationSalvo();
    playMidnightFanfare();

    // Continuous gentle celebration confetti shower
    if (celebrationLoopId) clearInterval(celebrationLoopId);
    celebrationLoopId = setInterval(() => {
      if (!isCelebrating) return;
      spawnConfettiBurst(Math.random() * skyW, -12, 16, Math.PI * 0.7, Math.PI * 0.5, 1, 3.8);
      if (Math.random() < 0.45) {
        spawnFireworkSparkles(
          skyW * (0.18 + Math.random() * 0.64),
          skyH * (0.18 + Math.random() * 0.34),
          20
        );
      }
    }, 2600);
  }

  function exitCelebration() {
    if (new Date().getTime() >= TARGET_DATE.getTime() && !isPreviewMode) return;
    isCelebrating = false;
    isPreviewMode = false;

    if (celebrationLoopId) {
      clearInterval(celebrationLoopId);
      celebrationLoopId = null;
    }

    body.classList.remove("state-celebration");
    body.classList.add("state-countdown");
    celebrationPanel.hidden = true;
    countdownPanel.hidden = false;
    previewLabel.textContent = "Preview 12:00 AM";
    updateCountdown();
  }

  // ===== Main Animation Loop =====
  function animate(now) {
    drawSky(now);
    drawConfetti();

    if (isCelebrating && !quoteAutoPaused) {
      const elapsed = now - quoteTimerStart;
      const pct = Math.min(100, (elapsed / QUOTE_DURATION_MS) * 100);
      quoteProgress.style.width = `${pct.toFixed(1)}%`;
      if (elapsed >= QUOTE_DURATION_MS) {
        showQuote(quoteIndex + 1);
      }
    }

    requestAnimationFrame(animate);
  }

  // ===== Events =====
  window.addEventListener("resize", resizeCanvases);
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  prevQuoteBtn.addEventListener("click", () => showQuote(quoteIndex - 1));
  nextQuoteBtn.addEventListener("click", () => showQuote(quoteIndex + 1));

  quoteFrame.addEventListener("mouseenter", () => { quoteAutoPaused = true; });
  quoteFrame.addEventListener("mouseleave", () => {
    quoteAutoPaused = false;
    quoteTimerStart = performance.now();
  });

  burstBtn.addEventListener("click", () => {
    launchGrandCelebrationSalvo();
    playMidnightFanfare();
  });

  backToTimerBtn.addEventListener("click", exitCelebration);

  previewBtn.addEventListener("click", () => {
    if (isCelebrating) {
      exitCelebration();
    } else {
      enterCelebration(true);
    }
  });

  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundIcon.textContent = soundEnabled ? "♫" : "♪";
    soundLabel.textContent = soundEnabled ? "Sound On" : "Sound Off";
    if (soundEnabled) {
      ensureAudio();
      playSacredBell(523.25, 0, 1.4, 0.06);
    }
  });

  fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // ===== Init =====
  buildAstrolabeDetails();
  resizeCanvases();
  updateCountdown();
  setInterval(updateCountdown, 250);
  setInterval(rotatePreludeQuote, 8000);
  requestAnimationFrame(animate);
})();
