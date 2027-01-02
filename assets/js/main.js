/* Azzurro — animações e interações da landing page (GSAP + ScrollTrigger + Lenis) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = root.classList.contains('touch');

  /* ---------- Mockups: desenhados em tamanho fixo e ajustados ao contêiner ---------- */
  var small = matchMedia('(max-width: 760px)');
  function fit() {
    $$('[data-fit]').forEach(function (el) {
      var base = small.matches && el.dataset.fitSm || el.dataset.fit;
      el.style.transform = 'scale(' + el.parentElement.clientWidth / base + ')';
    });
  }
  fit();
  addEventListener('resize', fit);

  /* ---------- Menu ---------- */
  var nav = $('#nav'), burger = $('.nav__burger');
  function menu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('is-open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  function navState() { nav.classList.toggle('is-on', scrollY > 30); }
  addEventListener('scroll', navState, { passive: true });
  navState();

  /* ---------- Links internos: sempre rolam a página, nunca um bloco por dentro ---------- */
  var lenis;
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var to = $(a.getAttribute('href'));
      menu(false);
      if (!to || a.classList.contains('skip')) return;
      e.preventDefault();
      history.pushState(null, '', a.getAttribute('href'));
      var y = to.id === 'topo' ? 0 : Math.max(0, to.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(to).scrollMarginTop) || 0));
      if (lenis) lenis.scrollTo(y, { duration: 1.3 });
      else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Sob medida: alternador ---------- */
  var seg = $('.seg'), segPill = $('.seg i'), segBtns = $$('.seg button'), hasG = !!window.gsap;
  function movePill() {
    var b = $('.seg [aria-pressed=true]');
    segPill.style.width = b.offsetWidth + 'px';
    segPill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  segBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-pressed') === 'true') return;
      segBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      movePill();
      $$('#plans .plan').forEach(function (p, i) {
        var views = $$('.v', p), next = views[+b.dataset.view];
        views.forEach(function (v) { v.classList.toggle('is-on', v === next); });
        if (hasG && !calm) gsap.fromTo(next.querySelectorAll('h3,p,strong,li'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .55, stagger: .035, delay: i * .06, ease: 'power3.out' });
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
  movePill();
  addEventListener('resize', movePill);
  if (document.fonts) document.fonts.ready.then(movePill);

  /* ---------- Segurança: pilares que alternam sozinhos ---------- */
  var tabs = $$('.picks button'), says = $$('.say'), cur = 0, timer, vaultSeen = false, picked = false;
  function show(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; });
    says.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
    if (focus) tabs[cur].focus();
  }
  function play() { clearInterval(timer); if (!calm && vaultSeen && !picked) timer = setInterval(function () { show(cur + 1); }, 5200); }
  function pause() { clearInterval(timer); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { picked = true; pause(); show(i); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); picked = true; pause(); show(cur + d, true); }
    });
  });
  [$('#vault'), $('.picks')].forEach(function (el) {
    el.addEventListener('mouseenter', pause); el.addEventListener('mouseleave', play);
  });

  /* ---------- Ecossistema: linhas entre o centro e cada ferramenta ---------- */
  var hub = $('#hub'), hubSvg = $('.hub__lines'), nodes = $$('.hub__nodes li');
  var NS = 'http://www.w3.org/2000/svg', CX = 500, CY = 235;
  var links = nodes.map(function (li) {
    var x = parseFloat(li.style.getPropertyValue('--x')) * 10, y = parseFloat(li.style.getPropertyValue('--y')) * 5.6;
    var mx = (x + CX) / 2;
    var d = 'M' + x + ' ' + y + 'C' + mx + ' ' + y + ' ' + mx + ' ' + CY + ' ' + CX + ' ' + CY;
    return ['', 'hot'].map(function (c) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); if (c) { p.setAttribute('class', c); p.style.opacity = 0; }
      hubSvg.appendChild(p); return p;
    });
  });

  window.azzurroPronto = true;
  if (calm || !hasG || !window.ScrollTrigger) { root.classList.remove('js'); return; }

  /* ================= A partir daqui: movimento ================= */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  if (window.Lenis && !touch && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: .11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  /* ---------- Parallax: o navegador move, o JS só mede; sem suporte, o GSAP assume ---------- */
  var native = window.CSS && CSS.supports('animation-timeline', 'scroll()') && CSS.supports('translate', '0 1px'), pars = [];
  function num(v) { return typeof v === 'function' ? v() : v; }
  function top(el) { return el.getBoundingClientRect().top + scrollY; }
  function measure() {
    pars.forEach(function (p) {
      [['--f', p[1]], ['--t', p[2]], ['--a', p[3]], ['--b', p[4]]].forEach(function (v) { p[0].style.setProperty(v[0], num(v[1]).toFixed(1) + 'px'); });
      p[0].classList.add('par');
    });
  }
  function par(el, from, to, start, end) {
    if (touch) return;                                                // no toque, quem cuida das árvores é o CSS
    if (native) { pars.push([el, from, to, start, end]); return; }
    gsap.fromTo(el, { y: from }, { y: to, ease: 'none', scrollTrigger: { start: start, end: end, scrub: true, invalidateOnRefresh: true } });
  }
  ScrollTrigger.addEventListener('refresh', measure);

  /* ---------- Entrada do hero ---------- */
  var fades = $$('.hero [data-intro=fade]');
  gsap.timeline({ delay: .1 })
    .fromTo(fades[0], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .9 }, 0)
    .to('.hero [data-lines] .ln>span', { y: 0, yPercent: 0, startAt: { y: 0, yPercent: 112 }, duration: 1.15, stagger: .12, ease: 'power4.out' }, .05)
    .fromTo('.app-wrap', { opacity: 0, y: 190 }, { opacity: 1, y: 0, duration: 1.5, ease: 'power4.out' }, .3)
    .fromTo(fades.slice(1), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: .14 }, .5);

  /* ---------- Parallax do hero: céu lento, app no ritmo da página, árvores revelando o app ---------- */
  var hero = $('.hero'), trees = $('.hero__trees'), appWrap = $('.app-wrap');
  function treeStart() {
    var rest = trees.offsetTop;                                      // topo das árvores no fim do trajeto
    return Math.min(0, innerHeight * .865 - rest);                    // no início, só as copas aparecem
  }
  var heroEnd = function () { return hero.offsetHeight; };
  par(trees, treeStart, 0, 0, function () { return Math.max(1, hero.offsetHeight - innerHeight * .9); });
  par($('.hero__sky'), 0, function () { return innerHeight * .42; }, 0, heroEnd);
  par($('.app'), 0, -46, 0, heroEnd);
  gsap.fromTo('.strip', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, scrollTrigger: { trigger: '.strip', start: 'top 92%' } });

  /* ---------- Revelações ao rolar ---------- */
  $$('.sec [data-lines]').forEach(function (h) {
    gsap.fromTo($$('.ln>span', h), { y: 0, yPercent: 112 }, { yPercent: 0, duration: 1.1, stagger: .12, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('[data-rise]').forEach(function (el) {
    var big = el.offsetHeight > 260;
    gsap.fromTo(el, { opacity: 0, y: big ? 80 : 18 }, { opacity: 1, y: 0, duration: big ? 1.3 : .9, scrollTrigger: { trigger: el, start: big ? 'top 96%' : 'top 90%' } });
  });
  [['.steps', '.step'], ['.plans', '.plan'], ['.iso ul', 'li']].forEach(function (g) {
    var box = $(g[0]), items = $$(g[1], box).filter(function (e) { return e.parentElement === box; });
    ScrollTrigger.batch(items, { start: 'top 92%', once: true, onEnter: function (b) { gsap.fromTo(b, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.15, stagger: .13 }); } });
  });
  $$('[data-par]').forEach(function (el) {
    var v = +el.dataset.par, box = el.closest('.hub,.vault,.why');
    par(el, v, -v, function () { return top(box) - innerHeight; }, function () { return top(box) + box.offsetHeight; });
  });
  var word = $('.foot__word');
  [['span', .6], ['img', .34]].forEach(function (w) {
    var el = $(w[0], word);
    par(el, function () { return el.offsetHeight * w[1]; }, 0, function () { return top(word) - innerHeight; }, function () { return top(word) + word.offsetHeight - innerHeight; });
  });

  /* ---------- Laços: só rodam quando estão na tela ---------- */
  var loops = [], rolling = false, rest;
  function run(l) { l.on && !rolling ? l.tl.play() : l.tl.pause(); }
  function loop(trigger, build, delay) {
    var l = { tl: build().pause(), on: false };
    loops.push(l);
    ScrollTrigger.create({ trigger: trigger, start: 'top 95%', end: 'bottom 5%', onToggle: function (s) {
      l.on = s.isActive;
      if (l.on && delay && !l.tl.time()) gsap.delayedCall(delay, run, [l]); else run(l);
    } });
    return l.tl;
  }
  // No toque, os laços esperam a rolagem terminar: o aparelho fica livre para rolar.
  var iso = $('.iso'), isoOn = false;
  function arcs() { iso.classList.toggle('is-still', !isoOn || rolling); }
  ScrollTrigger.create({ trigger: iso, start: 'top bottom', end: 'bottom top', onToggle: function (s) { isoOn = s.isActive; arcs(); } });
  arcs();
  if (touch) addEventListener('scroll', function () {
    clearTimeout(rest);
    rest = setTimeout(function () { rolling = false; loops.forEach(run); arcs(); }, 180);
    if (!rolling) { rolling = true; loops.forEach(run); arcs(); }
  }, { passive: true });
  function draw(tl, p, dur, at) {
    var L = p.getTotalLength();
    gsap.set(p, { strokeDasharray: L, strokeDashoffset: L });
    tl.to(p, { strokeDashoffset: 0, duration: dur, ease: 'power1.inOut' }, at);
  }
  function cls(tl, el, c, on, at) { tl.call(function () { $(el) && $(el).classList.toggle(c, on); }, null, at); }

  // 1. Plataforma: abre o documento, lê, destaca, escreve o resultado e consolida o relatório
  loop('.hero', function () {                                         // o hero já está na tela na carga; o app ainda está subindo
    var ui = $('#ui'), row = $('#uRow'), novo = $('#uNew'), page = $('#uPage'), scan = $('#uScan'), desk = $('.u-desk'), cur = $('#uCur');
    var stat = $('#uStat'), statTx = $('#uStat b'), btn = $('#uBtn'), btnTx = $('#uBtn b'), btnBar = $('#uBtn i'), prog = $('#uProg');
    var marks = ['#uM1', '#uM2'].map(function (s) { return $(s); }), cards = $$('.u-pt'), pct = { v: 0 };
    var secs = $$('[data-u]').map(function (s) {
      var p = $('[data-say]', s), sk = document.createElement('span');
      p.innerHTML = p.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
      sk.className = 'u-skel'; sk.innerHTML = '<i></i><i></i><i></i><i></i>'; s.appendChild(sk);
      return { words: $$('span', p), sk: sk, src: $('.u-src', s) };
    });
    var words = secs[0].words.concat(secs[1].words), sks = secs.map(function (s) { return s.sk; }), srcs = secs.map(function (s) { return s.src; });
    function at(el, dx, dy) {                                         // posição de um elemento dentro do desenho, sem a escala
      var a = ui.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width / ui.offsetWidth;
      return { x: (b.left - a.left + b.width * dx) / k, y: (b.top - a.top + b.height * dy) / k };
    }
    function go(el, dx, dy, dur) { return function () { if (el.offsetWidth) gsap.to(cur, Object.assign({ duration: dur, ease: 'power2.inOut', overwrite: 'auto' }, at(el, dx, dy))); }; }
    function status(t, ok) { statTx.textContent = t; stat.classList.toggle('is-ok', !!ok); }
    function zero() {
      row.classList.remove('on'); btn.classList.remove('is-ok'); btnTx.textContent = 'Consolidar relatório'; status('Aguardando documento');
      gsap.set(words.concat(srcs), { opacity: 0 }); gsap.set(cards, { opacity: 0, y: 14 }); gsap.set(sks, { opacity: 1 });
      gsap.set(marks, { backgroundSize: '0% 100%' }); gsap.set(page, { opacity: 0, y: 16 }); gsap.set(novo, { opacity: 0, x: -14 });
      gsap.set([prog, btnBar], { scaleX: 0, opacity: 1 }); gsap.set(btn, { opacity: .45 }); gsap.set(scan, { opacity: 0, y: -74 });
      gsap.set(cur, Object.assign({ opacity: 1, scale: 1 }, at(desk, .62, .42)));
    }
    zero();
    var tl = gsap.timeline({ repeat: -1, repeatDelay: .2 }), T = 5.2, S = 2.2;
    tl.call(zero, null, 0)
      .call(go(row, .55, .55, 1), null, .25)
      .to(cur, { scale: .8, duration: .12, yoyo: true, repeat: 1 }, 1.35)
      .call(function () { row.classList.add('on'); status('Abrindo documento'); }, null, 1.45)
      .to(page, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, 1.55)
      .call(go(desk, .88, .3, 1.2), null, 1.9)
      // leitura
      .set(scan, { opacity: 1 }, S)
      .fromTo(scan, { y: -74 }, { y: function () { return desk.offsetHeight - 76; }, duration: T, ease: 'none', immediateRender: false }, S)
      .to(page, { y: function () { return Math.min(0, desk.offsetHeight - 760); }, duration: T, ease: 'none' }, S)
      .fromTo(pct, { v: 0 }, { v: 100, duration: T, ease: 'none', immediateRender: false, onUpdate: function () { var t = 'Analisando ' + Math.round(pct.v) + '%'; if (statTx.textContent !== t && pct.v < 100) status(t); } }, S)
      .to(prog, { scaleX: 1, duration: T, ease: 'none' }, S)
      .to(sks, { opacity: .45, duration: .65, yoyo: true, repeat: 3, ease: 'sine.inOut' }, S)
      .to(scan, { opacity: 0, duration: .4 }, S + T)
      .to(marks[0], { backgroundSize: '100% 100%', duration: 1, ease: 'power1.inOut' }, S + T * .5)
      .to(marks[1], { backgroundSize: '100% 100%', duration: .9, ease: 'power1.inOut' }, S + T * .8);
    [S + T * .58, S + T * .86].forEach(function (t, i) {              // resultado escrito palavra por palavra
      tl.to(secs[i].sk, { opacity: 0, duration: .25, overwrite: 'auto' }, t)
        .to(secs[i].words, { opacity: 1, duration: .2, stagger: .03, ease: 'none' }, t + .1)
        .fromTo(secs[i].src, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .4, immediateRender: false }, t + 1.35);
    });
    var E = S + T + 1.1;
    tl.call(function () { status('Revisão em andamento'); }, null, S + T + .05)
      .to(prog, { opacity: 0, duration: .4 }, S + T + .2)
      .to(cards, { opacity: 1, y: 0, duration: .6, stagger: .4, ease: 'power3.out' }, E)
      .to(btn, { opacity: 1, duration: .4 }, E + .9)
      // relatório
      .call(go(btn, .6, .6, 1.1), null, E + 1)
      .to(cur, { scale: .8, duration: .12, yoyo: true, repeat: 1 }, E + 2.3)
      .call(function () { btnTx.textContent = 'Consolidando...'; }, null, E + 2.4)
      .to(btnBar, { scaleX: 1, duration: 1.3, ease: 'power1.inOut' }, E + 2.4)
      .call(function () { btnTx.textContent = 'Relatório consolidado'; btn.classList.add('is-ok'); status('Revisão concluída', true); }, null, E + 3.75)
      .set(btnBar, { scaleX: 0 }, E + 3.76)
      .to(novo, { opacity: 1, x: 0, duration: .6, ease: 'power3.out' }, E + 3.9)
      .to(cur, { opacity: 0, duration: .4 }, E + 4.2)
      .to([page, novo].concat(words, srcs, cards), { opacity: 0, duration: .45, ease: 'none' }, E + 7.4);
    return tl;
  }, 1.2);

  // 2. Equipe trabalhando junta
  loop('#team', function () {
    var nar = small.matches ? 44 : 0;                                 // no celular o balão não pode sair do cartão
    gsap.set('#c1', { x: 140, y: 88 }); gsap.set('#c2', { x: 104, y: 178 }); gsap.set('#c3', { x: 226 - nar, y: 100 });
    var tl = gsap.timeline({ repeat: -1, defaults: { duration: 1.3, ease: 'power2.inOut' } });
    tl.to('#c1', { x: 160, y: 128 }, .4).to('#c2', { x: 62, y: 160 }, .7).to('#c3', { x: 234 - nar, y: 106 }, .9);
    cls(tl, '#skA', 'is-live', true, 1.9);
    tl.to('#c2', { x: 72, y: 152, duration: .8 }, 2).to('#skA', { x: 7, y: -4, duration: .8 }, 2).to('#c1', { x: 226, y: 96 }, 2.4);
    cls(tl, '#skB', 'is-live', true, 3.6);
    tl.to('#c3', { x: 232 - nar, y: 170 }, 3.3);
    cls(tl, '#skC', 'is-live', true, 4.5); cls(tl, '#skA', 'is-live', false, 4.3); cls(tl, '#skB', 'is-live', false, 5.2);
    tl.to('#skA', { x: 0, y: 0, duration: .8 }, 4.4).to('#c2', { x: 104, y: 178 }, 4.6).to('#c1', { x: 140, y: 88 }, 5.2).to('#c3', { x: 226 - nar, y: 100 }, 5.8);
    cls(tl, '#skC', 'is-live', false, 5.9);
    return tl;
  });

  // 3. Três passos
  loop('#s1', function () {
    var tl = gsap.timeline({ repeat: -1, repeatDelay: .5 });
    $$('#s1 .live path').forEach(function (p, i) { p.style.stroke = '#3d9fd6'; draw(tl, p, .9, .4 + i * .35); });
    cls(tl, '#s1 .tg', 'on', true, 2.2);
    tl.fromTo('#s1 .sq--ink', { scale: 1 }, { scale: 1.09, duration: .25, yoyo: true, repeat: 1, ease: 'power2.out' }, 2.15)
      .to('#s1 .live path', { opacity: 0, duration: .5 }, 5);
    cls(tl, '#s1 .tg', 'on', false, 5.1);
    return tl.to({}, { duration: .3 });
  }, .7);
  loop('#s2', function () {
    var tl = gsap.timeline({ repeat: -1, repeatDelay: .4 }), a = '#s2 .sk--drag', b = '#s2 .cur';
    tl.to(b, { x: -8, y: -4, duration: .5 }, .4).to(a, { rotation: -4, borderColor: '#2f9e74', duration: .3 }, .9)
      .to([a, b], { x: '-=130', y: '+=8', duration: 1.4, ease: 'power2.inOut' }, 1.2)
      .to(a, { rotation: 0, borderColor: 'rgba(47,158,116,0)', duration: .3 }, 2.6)
      .to(b, { x: '+=52', y: '+=2', duration: .8, ease: 'power2.inOut' }, 3)
      .to([a, b], { opacity: 0, duration: .4 }, 4.9).set([a, b], { x: 0, y: 0 }, 5.4).to([a, b], { opacity: 1, duration: .4 }, 5.5);
    return tl;
  }, 1);
  loop('#s3', function () {
    var tl = gsap.timeline({ repeat: -1, repeatDelay: .3 });
    tl.fromTo('#s3 .row', { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: .55, stagger: .14 }, .1)
      .to('#s3 .row--bad b', { scale: .88, duration: .14, yoyo: true, repeat: 1 }, 2.6);
    cls(tl, '#s3 .row--bad', 'fix', true, 2.9);
    tl.to('#s3 .row', { opacity: 0, duration: .4 }, 5.6);
    cls(tl, '#s3 .row--bad', 'fix', false, 6);
    return tl.to({}, { duration: .1 });
  });

  // 4. Pulsos do ecossistema: entra por uma ferramenta, passa pela Azzurro, sai em outra
  loop('#hub', function () {
    var tl = gsap.timeline({ repeat: -1 }), t = .5;
    [[4, 8], [0, 9], [6, 2], [5, 3], [7, 1]].forEach(function (pair) {
      var a = links[pair[0]][1], b = links[pair[1]][1], La = a.getTotalLength(), Lb = b.getTotalLength(), na = nodes[pair[0]], nb = nodes[pair[1]];
      tl.call(function () { na.classList.add('is-hot'); }, null, t)
        .fromTo(a, { opacity: 1, strokeDasharray: La, strokeDashoffset: La }, { strokeDashoffset: 0, duration: 1, ease: 'power1.inOut', immediateRender: false }, t)
        .to('.hub__core', { scale: 1.06, boxShadow: '0 0 0 12px rgba(153,203,231,.16)', duration: .35 }, t + .95)
        .to('.hub__core', { scale: 1, boxShadow: '0 0 0 0px rgba(153,203,231,0)', duration: .7 }, t + 1.3)
        .fromTo(b, { opacity: 1, strokeDasharray: Lb, strokeDashoffset: -Lb }, { strokeDashoffset: 0, duration: 1, ease: 'power1.inOut', immediateRender: false }, t + 1.25)
        .call(function () { nb.classList.add('is-hot', 'is-ok'); }, null, t + 2.2)
        .to([a, b], { opacity: 0, duration: .5 }, t + 3.2)
        .call(function () { na.classList.remove('is-hot'); nb.classList.remove('is-hot', 'is-ok'); }, null, t + 3.5);
      t += 3.8;
    });
    return tl;
  });

  ScrollTrigger.create({ trigger: '#vault', start: 'top 80%', end: 'bottom 10%', onToggle: function (s) { vaultSeen = s.isActive; s.isActive ? play() : pause(); } });

  measure();
  addEventListener('load', function () { fit(); ScrollTrigger.refresh(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
