/* =========================================================
   Xadicha — Qizlar bazmi · interactive invitation
   Sections: 1 art  2 particles  3 open/close  4 tilt  5 music
   ========================================================= */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), tilt = $('#tilt'), card = $('#card'),
        seal = $('#seal'), cover = $('#cover'), hint = $('#hint'),
        replay = $('#replay');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- 1. ART: roses + baby's-breath generated as inline SVG ---------- */
  function roseSVG() {
    let s = '<svg viewBox="-50 -50 100 100">';
    const ring = (n, cy, rx, ry, off) => {
      for (let i = 0; i < n; i++)
        s += `<ellipse cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${off + i * 360 / n})" fill="url(#pk)" stroke="#d3708f" stroke-width=".7"/>`;
    };
    ring(8, -27, 20, 22, 0); ring(6, -18, 15, 17, 22); ring(5, -11, 10, 12, 10); ring(3, -5, 6, 7, 40);
    s += '<circle r="3.5" fill="#e48aa4"/><path d="M-4 0a4 4 0 1 1 6 3" fill="none" stroke="#c9577b" stroke-width="1"/></svg>';
    return s;
  }
  function gypSVG(n) {
    let s = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">';
    for (let i = 0; i < n; i++) {
      const x = rand(5, 95), y = rand(5, 95);
      s += `<path d="M${x < 50 ? 0 : 100} ${y < 50 ? 0 : 100}L${x} ${y}" stroke="#9aa77a" stroke-width=".5" opacity=".6"/>` +
           `<circle cx="${x}" cy="${y}" r="${rand(1.3, 2.6)}" fill="#fff" stroke="#f0bccb" stroke-width=".4"/><circle cx="${x}" cy="${y}" r=".6" fill="#e48aa4"/>`;
    }
    return s + '</svg>';
  }
  document.querySelectorAll('.rose').forEach((el) => (el.innerHTML = roseSVG()));
  document.querySelectorAll('.gyp').forEach((el) => (el.innerHTML = gypSVG(+el.dataset.n || 24)));

  /* ---------- 2. PARTICLES: gold sparkles, petals, confetti burst ---------- */
  const cv = $('#fx'), cx = cv.getContext('2d');
  let W = 0, H = 0, state = 'closed';
  const parts = [];
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', resize); resize();

  const GOLD = ['#f5d77f', '#d4af37', '#fff3b0', '#f2adc0', '#fbe3e8', '#9a2142'];
  const spark = () => parts.push({ t: 's', x: rand(0, W), y: rand(H * .2, H), vx: rand(-.1, .1), vy: -rand(.1, .45), l: 0, m: rand(160, 320), r: rand(3, 8), rot: rand(0, 3) });
  const petal = () => parts.push({ t: 'p', x: rand(0, W), y: -12, vx: rand(-.3, .3), vy: rand(.4, 1), rot: rand(0, 6), vr: rand(-.03, .03), r: rand(5, 9), l: 0, m: 1e9 });
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(2, 9);
      parts.push({ t: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 0, m: rand(70, 120), w: rand(3, 7), h: rand(2, 4), rot: rand(0, 6), vr: rand(-.3, .3), c: GOLD[(Math.random() * GOLD.length) | 0] });
    }
  }
  function drawStar(x, y, r, rot) {
    cx.beginPath();
    for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .3 : r; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    cx.closePath(); cx.fill();
  }
  function frame() {
    cx.clearRect(0, 0, W, H);
    if (!reduce) {
      if (Math.random() < (state === 'open' ? .05 : .13)) spark();
      if (Math.random() < .035) petal();
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.l++; p.x += p.vx; p.y += p.vy;
      if (p.t === 's') {
        cx.globalAlpha = Math.sin(Math.PI * p.l / p.m); cx.fillStyle = '#f5d77f'; drawStar(p.x, p.y, p.r, p.rot + p.l * .02);
      } else if (p.t === 'p') {
        p.rot += p.vr; p.vx += Math.sin(p.l * .03) * .01; cx.globalAlpha = .75; cx.fillStyle = '#f2adc0';
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); cx.fill(); cx.restore();
      } else {
        p.vy += .13; p.vx *= .99; p.rot += p.vr; cx.globalAlpha = Math.max(0, 1 - p.l / p.m); cx.fillStyle = p.c;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
      }
      if (p.l > p.m || p.y > H + 20) parts.splice(i, 1);
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- 3. OPEN / CLOSE CHOREOGRAPHY ---------- */
  let busy = false, timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function openInvitation() {
    if (state !== 'closed' || busy) return;
    busy = true; state = 'opening'; clearTimers();
    startMusic();
    const r = seal.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 110);       // step 1: seal breaks, gold burst
    seal.classList.add('break');
    later(450, () => stage.classList.add('curtains-open'));         // step 2: curtains swing open in 3D
    later(950, () => { stage.classList.add('card-up'); burst(W / 2, H * .4, 80); }); // step 3: card rises
    later(1800, () => {                                              // step 4: staggered content reveal
      stage.classList.add('revealed'); state = 'open'; busy = false;
      replay.hidden = false; replay.focus({ preventScroll: true });
    });
  }

  function closeInvitation() {
    if (state !== 'open' || busy) return;
    busy = true; clearTimers(); replay.hidden = true;
    stage.classList.remove('revealed');
    later(500, () => stage.classList.remove('card-up'));
    later(900, () => stage.classList.remove('curtains-open'));
    later(2300, () => {
      seal.classList.remove('break'); state = 'closed'; busy = false; seal.focus({ preventScroll: true });
    });
  }

  seal.addEventListener('click', (e) => { e.stopPropagation(); openInvitation(); });
  cover.addEventListener('click', openInvitation);   // whole cover is tappable
  replay.addEventListener('click', closeInvitation);

  /* ---------- 4. 3D TILT + LIGHT GLARE (mouse + touch) ---------- */
  function onMove(e) {
    if (reduce) return;
    const x = e.clientX / W - .5, y = e.clientY / H - .5;
    tilt.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
    tilt.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
    const b = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((e.clientY - b.top) / b.height * 100).toFixed(1) + '%');
  }
  const resetTilt = () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); };
  addEventListener('pointermove', onMove);
  addEventListener('pointerleave', resetTilt);
  addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') resetTilt(); });

  /* ---------- 5. MUSIC: optional assets/music.mp3 ---------- */
  const bgm = $('#bgm');
  let musicStarted = false, musicAttempting = false;
  function playMusic() {
    if (musicAttempting || bgm.ended) return;
    musicAttempting = true;
    bgm.play().then(() => {
      musicStarted = true;
      musicAttempting = false;
    }).catch((error) => {
      musicAttempting = false;
      console.error('Invitation music could not be played.', error);
    });
  }
  function startMusic() {
    if (!musicStarted) playMusic();
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && musicStarted && bgm.paused && !bgm.ended) playMusic();
  });
})();
