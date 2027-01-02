/* Azzurro — linhas de luz: feixes azuis, brancos e roxos em três profundidades, desenhados em canvas.
   Cada <canvas data-linhas="tipo"> só é desenhado enquanto está na tela. */
(function () {
  'use strict';
  var list = Array.prototype.slice.call(document.querySelectorAll('canvas[data-linhas]'));
  if (!list.length || !window.IntersectionObserver) return;
  var root = document.documentElement, touch = root.classList.contains('touch');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var light = false, BG = '4,7,12', STEP = touch ? 26 : 20, FRAME = touch ? 31 : 15;             // no toque, 30 quadros por segundo bastam

  /* Feixe: n linhas; c centro e w abertura (fração da altura); a ondulação; f frequência; v velocidade; z profundidade; o opacidade */
  var PAL = {
    azul: [[0, '#2f86d8'], [.3, '#9ad6f7'], [.55, '#3d9fd6'], [.8, '#7f8dff'], [1, '#2f86d8']],
    roxo: [[0, '#6a4dff'], [.25, '#a08bff'], [.5, '#4f7df0'], [.75, '#b79bff'], [1, '#6a4dff']],
    luz: [[0, '#8fd0f5'], [.28, '#ffffff'], [.5, '#a9b4ff'], [.72, '#ffffff'], [1, '#8a6bff']]
  };
  var TYPES = {
    hero: { base: true, fade: .58, beams: [
      { n: 15, p: 'roxo', c: .26, w: .17, a: .11, f: 2.1, v: .16, z: .5, o: .95, ph: .4 },
      { n: 17, p: 'azul', c: .36, w: .20, a: .10, f: 1.6, v: -.2, z: 1, o: 1, ph: 2.1 },
      { n: 11, p: 'luz', c: .47, w: .12, a: .08, f: 2.5, v: .26, z: 1.7, o: 1, ph: 4.4 }] },
    ceu: { beams: [
      { n: 9, p: 'roxo', c: .50, w: .16, a: .12, f: 1.1, v: .09, z: .3, o: .34, ph: 1.2 },
      { n: 10, p: 'azul', c: .66, w: .18, a: .10, f: 1.4, v: -.11, z: .6, o: .38, ph: 3.3 }] },
    hub: { beams: [
      { n: 11, p: 'roxo', c: .50, w: .24, a: .15, f: 2.2, v: .16, z: .5, o: .5, ph: 5 },
      { n: 13, p: 'azul', c: .62, w: .24, a: .13, f: 1.7, v: -.2, z: 1.1, o: .7, ph: .9 },
      { n: 6, p: 'luz', c: .70, w: .12, a: .11, f: 2.6, v: .25, z: 1.7, o: .7, ph: 2.6 }] },
    cofre: { beams: [
      { n: 15, p: 'roxo', c: .34, w: .30, a: .13, f: 1.9, v: .13, z: .5, o: .85, ph: 2.2 },
      { n: 17, p: 'azul', c: .58, w: .32, a: .12, f: 1.5, v: -.16, z: 1, o: .95, ph: 4.9 },
      { n: 8, p: 'luz', c: .72, w: .14, a: .10, f: 2.3, v: .2, z: 1.6, o: .85, ph: .3 }] },
    rodape: { beams: [
      { n: 13, p: 'roxo', c: .60, w: .17, a: .10, f: 1.9, v: .16, z: .5, o: .6, ph: 3.1 },
      { n: 15, p: 'azul', c: .70, w: .19, a: .09, f: 1.5, v: -.2, z: 1, o: .8, ph: .6 },
      { n: 9, p: 'luz', c: .79, w: .11, a: .07, f: 2.4, v: .26, z: 1.7, o: .85, ph: 5.2 }] }
  };

  var baked = touch ? list.filter(function (cv) { return cv.dataset.linhas === 'ceu'; }) : [];
  var make = function (cv, k) {
    return { cv: cv, g: cv.getContext('2d'), t: TYPES[cv.dataset.linhas], on: false, w: 0, h: 0, k: k, pulses: [] };
  };
  baked = baked.map(make);
  var items = list.filter(function (cv) { return !baked.some(function (b) { return b.cv === cv; }); }).map(make);

  function size(it) {
    var w = it.cv.clientWidth, h = it.cv.clientHeight;
    if (!w || !h) return;
    var d = Math.min(window.devicePixelRatio || 1, light ? 1 : touch ? 1.5 : 2, 4200 / w);
    if (it.t === TYPES.ceu) d = Math.min(d, 1);
    d = Math.max(d, .75);
    if (it.w === w && it.h === h && it.d === d) return;
    it.w = w; it.h = h; it.d = d;
    it.cv.width = Math.round(w * d); it.cv.height = Math.round(h * d);
    it.t.beams.forEach(function (b) {
      (it.ink = it.ink || {})[b.p] = PAL[b.p].reduce(function (gr, s) { gr.addColorStop(s[0], s[1]); return gr; }, it.g.createLinearGradient(0, 0, w, 0));
    });
    var many = Math.max(3, Math.min(9, Math.round(w / 330)));         // pulsos de luz, conforme a largura
    it.pulses = [];
    for (var i = 0; i < many; i++) {
      var bi = i % it.t.beams.length, n = it.t.beams[bi].n;
      it.pulses.push({ b: bi, u: ((i * 7 + 2) % n) / (n - 1), at: i / many + (i % 3) * .07, v: 150 + (i * 53) % 130 });
    }
  }

  /* telas de toque: as linhas do fundo viram parte da imagem de fundo, sem camada própria para compor na rolagem */
  function bake(it) {
    var box = it.cv.parentElement, w = box.clientWidth, h = box.clientHeight;
    if (it.bw === w && it.bh && Math.abs(it.bh - h) < 140) return;    // a barra do navegador some e volta: não refaz
    it.bw = w; it.bh = h;
    it.cv.style.display = 'block'; size(it); draw(it, t0, s);
    box.style.background = '';
    var css = getComputedStyle(box).backgroundImage;
    box.style.background = 'url(' + it.cv.toDataURL() + ') 0 0/100% 100% no-repeat,' + css;
    it.cv.style.display = 'none'; it.cv.width = it.cv.height = it.w = 0;
  }

  /* altura de uma linha (u de 0 a 1 dentro do feixe) na posição x */
  function yAt(it, b, u, x, t, s, lift) {
    var X = x / 760 + s * .00042 * b.z + b.ph, h = it.h;
    var mid = b.c + b.a * (.62 * Math.sin(X * b.f + t * b.v) + .38 * Math.sin(X * b.f * 1.83 - t * b.v * 1.3 + b.ph));
    var open = .16 + .84 * (.5 + .5 * Math.sin(X * b.f * .71 + t * b.v * .8 + b.ph * 1.7));
    var twist = Math.sin(X * b.f * 1.21 - t * b.v * .9 + u * 2.6) * .32;
    return h * (mid + (u - .5 + twist * (u - .5)) * b.w * open * 1.5) + lift * b.z;
  }

  function draw(it, t, s) {
    var g = it.g, w = it.w, h = it.h, lift = 0;
    if (!w) return;
    if (!it.t.base) {                                                 // as camadas se afastam conforme o bloco cruza a tela
      var r = it.cv.getBoundingClientRect();
      lift = ((r.top + r.height / 2) / innerHeight - .5) * Math.min(46, h * .12);
    }
    g.setTransform(it.d, 0, 0, it.d, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    if (it.t.base) {                                                  // corpo escuro sob a linha mais alta: é ele que revela a plataforma
      g.beginPath(); g.moveTo(-STEP, h);
      for (var bx = -STEP; bx <= w + STEP; bx += STEP) {
        var crest = h;
        it.t.beams.forEach(function (b) { crest = Math.min(crest, yAt(it, b, 0, bx, t, s, 0), yAt(it, b, 1, bx, t, s, 0)); });
        g.lineTo(bx, crest);
      }
      g.lineTo(w + STEP, h); g.closePath();
      g.globalAlpha = 1; g.fillStyle = 'rgb(' + BG + ')'; g.fill();
    }
    var soft = it.t === TYPES.ceu;                                    // o fundo é discreto: dispensa o halo largo
    it.t.beams.forEach(function (b, bi) {
      var i, x, u, y;
      g.strokeStyle = it.ink[b.p];
      for (i = 0; i < b.n / 2; i++) {                                 // pares simétricos: um traço só por intensidade
        g.beginPath();
        [i, b.n - 1 - i].forEach(function (k, twin) {
          if (twin && k === i) return;
          u = k / (b.n - 1);
          for (x = -STEP; x <= w + STEP; x += STEP) { y = yAt(it, b, u, x, t, s, lift); x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        });
        var edge = Math.abs(i / (b.n - 1) - .5) * 2, main = i === 0;
        if (main && !soft) { g.globalAlpha = b.o * .09; g.lineWidth = 14; g.stroke(); }
        if (main) { g.globalAlpha = b.o * .16; g.lineWidth = 6; g.stroke(); }
        g.globalAlpha = b.o * (main ? 1 : .24 + .4 * edge * edge);
        g.lineWidth = main ? 1.8 : 1;
        g.stroke();
      }
      it.pulses.forEach(function (p) {
        if (p.b !== bi) return;
        var len = w + 420, hx = (p.at * len + t * p.v) % len - 120, seg = 24, q;
        if (b.v < 0) hx = w - hx;
        var dir = b.v < 0 ? 1 : -1;
        g.strokeStyle = '#fff'; g.lineWidth = 1.8;
        for (q = 0; q < 7; q++) {
          g.globalAlpha = Math.min(1, b.o * 1.3) * (1 - q / 7) * .9;
          g.beginPath();
          g.moveTo(hx + dir * q * seg, yAt(it, b, p.u, hx + dir * q * seg, t, s, lift));
          g.lineTo(hx + dir * (q + 1) * seg, yAt(it, b, p.u, hx + dir * (q + 1) * seg, t, s, lift));
          g.stroke();
        }
        y = yAt(it, b, p.u, hx, t, s, lift);
        g.fillStyle = '#bfe3ff'; g.globalAlpha = .2 * b.o; g.beginPath(); g.arc(hx, y, 9, 0, 6.3); g.fill();
        g.fillStyle = '#fff'; g.globalAlpha = Math.min(1, b.o * 1.4); g.beginPath(); g.arc(hx, y, 2.2, 0, 6.3); g.fill();
      });
    });
    g.globalAlpha = 1;
    if (it.t.base) {                                                  // some no fundo da página
      var f = g.createLinearGradient(0, h * it.t.fade, 0, h * .96);
      f.addColorStop(0, 'rgba(' + BG + ',0)'); f.addColorStop(1, 'rgb(' + BG + ')');
      g.fillStyle = f; g.fillRect(0, h * it.t.fade, w, h);
    }
  }

  var s = scrollY, last = 0, raf = 0, t0 = 20, prev = 0, slow = 0, seen = 0;
  function tick(now) {
    raf = 0;
    if (!light && prev && now - prev < 200) {                         // computador sem folga: metade dos quadros e menos pontos
      seen++; if (now - prev > 25) slow++;
      if (seen === 45) { if (slow > 18) { light = true; FRAME = 31; STEP = 28; resize(); } seen = slow = 0; }
    }
    prev = now;
    if (rolling) { prev = 0; return; }
    if (now - last >= FRAME) {
      var dt = Math.min(now - last, 60) / 1000; last = now; t0 += dt;
      if (!touch && !light) s += (scrollY - s) * Math.min(1, dt * 7);                       // rolagem suavizada: nunca dá tranco
      items.forEach(function (it) { if (it.on) draw(it, t0 + it.k * 9, s); });
    }
    start();
  }
  var rolling = false, rest;
  addEventListener('scroll', function () {                            // toque ou computador sem folga: a rolagem tem prioridade
    if (!touch && !light) return;
    rolling = true; clearTimeout(rest);
    rest = setTimeout(function () { rolling = false; start(); }, 180);
  }, { passive: true });
  function start() { if (!raf && !rolling && !calm && !document.hidden && items.some(function (it) { return it.on; })) raf = requestAnimationFrame(tick); }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { items.forEach(function (it) { if (it.cv === e.target) { it.on = e.isIntersecting; if (it.on) { size(it); draw(it, t0 + it.k * 9, s); } } }); });
    start();
  }, { rootMargin: '80px' });
  function resize() { baked.forEach(bake); items.forEach(function (it) { size(it); draw(it, t0 + it.k * 9, s); }); }
  items.forEach(function (it) { io.observe(it.cv); if (window.ResizeObserver) new ResizeObserver(function () { size(it); draw(it, t0 + it.k * 9, s); }).observe(it.cv); });
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
  resize();
})();
