(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Today's hours (restaurant time zone)
  var hrs = { 0: '12:00–9:00 PM', 1: 'Closed', 2: 'Closed', 3: '3:30–9:00 PM', 4: '3:30–9:00 PM', 5: '2:00–9:30 PM', 6: '12:00–10:00 PM' };
  try {
    var d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })).getDay();
    if ($('#todayHours')) {
      var th = $('#todayHours');
      if (hrs[d] === 'Closed') { th.textContent = 'Open Wed–Sun'; if (th.previousElementSibling) th.previousElementSibling.textContent = 'Closed today'; }
      else th.textContent = hrs[d];
    }
    var row = $('.hours tr[data-d="' + d + '"]'); if (row) row.classList.add('today');
  } catch (e) {}

  function play(v) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // Sticky media frame: swap as each step reaches mid-screen; only the visible video plays
  var fx = $$('.frame .fx'), count = $('#count');
  if (fx.length) {
    fx.forEach(function (m, j) { m.style.zIndex = j; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = +e.target.dataset.i;
        fx.forEach(function (m, j) {
          m.classList.toggle('on', j <= i);
          if (m.tagName === 'VIDEO') { if (j === i && !reduce) play(m); else m.pause(); }
        });
        if (count) count.textContent = '0' + (i + 1) + ' / 0' + fx.length;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.step').forEach(function (s) { io.observe(s); });
  }

  // Narrow screens: step cards play their own video while on screen
  if (!reduce && $$('video.m-img').length) {
    var io3 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target; if (getComputedStyle(v).display === 'none') return;
        if (e.isIntersecting) play(v); else v.pause();
      });
    }, { threshold: 0.35 });
    $$('video.m-img').forEach(function (v) { io3.observe(v); });
  }

  // Hero video pause control
  var hv = $('#heroVid'), pb = $('#pauseBtn');
  if (hv && pb) {
    if (reduce) { hv.removeAttribute('autoplay'); hv.pause(); pb.textContent = 'Play'; }
    pb.addEventListener('click', function () { if (hv.paused) { hv.play(); pb.textContent = 'Pause'; } else { hv.pause(); pb.textContent = 'Play'; } });
  }

  // Menu: active category
  var cats = $$('.cats a');
  if (cats.length) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) cats.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.msec').forEach(function (s) { io2.observe(s); });
  }

  // Menu: photo peek on hover (mouse only)
  var peek = $('#peek');
  if (peek && matchMedia('(pointer:fine)').matches) {
    var pimg = peek.querySelector('img');
    $$('.item[data-img]').forEach(function (it) {
      it.addEventListener('mouseenter', function () { pimg.src = it.dataset.img; peek.classList.add('on'); });
      it.addEventListener('mouseleave', function () { peek.classList.remove('on'); });
    });
    addEventListener('mousemove', function (e) { peek.style.transform = 'translate(' + (e.clientX + 24) + 'px,' + (e.clientY - 90) + 'px)'; });
  }

  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if ($('#reel')) {
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.fromTo('#reel', { clipPath: 'inset(46% 0% 46% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0)
      .fromTo('#heroVid', { scale: 1.3 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
      .from('#h1 .line > span', { yPercent: 110, duration: 1, stagger: 0.12 }, 0.55)
      .from('#heroClaim,#heroEyebrow,#heroLede,#heroCtas,#heroFacts', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.95);
    gsap.to('#reel', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  if ($('.band')) {
    gsap.fromTo('#bandImg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.band .over p', { scale: 0.86, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.band', start: 'top 75%' } });
  }
})();

/* hide holiday notes after their date */
(function(){try{var t=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-until]').forEach(function(el){if(t<el.getAttribute('data-until'))return;var r=el.querySelector('[data-regular]');if(r){r.textContent=r.getAttribute('data-regular');var h=el.querySelector('.hol');if(h)h.remove();el.removeAttribute('data-until');}else el.remove();});}catch(e){}})();

/* Christmas notice: shown once per visitor, expires after Dec 25, 2026 */
(function () {
  try {
    if (new Date().toISOString().slice(0, 10) > '2026-12-25') return;
    var KEY = 'cg_xmas_2026';
    try { if (localStorage.getItem(KEY)) return; } catch (e) {}
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var prev = document.activeElement;
    var o = document.createElement('div');
    o.className = 'xm-ov';
    o.innerHTML =
      '<div class="xm-card" role="dialog" aria-modal="true" aria-labelledby="xmT">' +
      '<canvas class="xm-snow" aria-hidden="true"></canvas>' +
      '<div class="xm-lights" aria-hidden="true">' + new Array(15).join('<i></i>') + '</div>' +
      '<button class="xm-x" type="button" aria-label="Close">&times;</button>' +
      '<p class="xm-eyebrow">Happy Holidays from Crabby George\u2019s</p>' +
      '<h2 id="xmT">We\u2019re <span>open</span><br>Christmas Eve<br><em>&amp;</em> Christmas Day</h2>' +
      '<p class="xm-sub">Doors open at 12 PM both days. Skip the cooking: crab legs, 120+ buffet items and the whole family at one table.</p>' +
      '<div class="xm-btns"><a class="xm-b1" href="/reservations/">Reserve a table</a><a class="xm-b2" href="tel:+18438394044">Call (843) 839-4044</a></div>' +
      '</div>';
    document.body.appendChild(o);
    var card = o.querySelector('.xm-card');

    function close() {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      o.classList.remove('on');
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key);
      setTimeout(function () { o.remove(); }, 400);
      if (prev && prev.focus) prev.focus();
    }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = [].slice.call(card.querySelectorAll('button,a[href]'));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    }
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    o.querySelector('.xm-x').addEventListener('click', close);
    card.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem(KEY, '1'); } catch (e) {} }); });
    document.addEventListener('keydown', key);

    // snowfall inside the card
    var cv = o.querySelector('.xm-snow'), cx = cv.getContext('2d'), fl = [], raf = 0, W = 0, H = 0;
    function size() { var r = card.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; }
    function mk(top) { return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1 + Math.random() * 2.8, v: .5 + Math.random() * 1.1, s: Math.random() * 6.28 }; }
    function tick() {
      cx.clearRect(0, 0, W, H); cx.fillStyle = 'rgba(255,255,255,.85)';
      fl.forEach(function (f) {
        f.y += f.v; f.s += .02; f.x += Math.sin(f.s) * .4;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
      });
      raf = requestAnimationFrame(tick);
    }
    setTimeout(function () {
      o.classList.add('on');
      card.querySelector('.xm-b1').focus({ preventScroll: true });
      if (!reduce) { size(); for (var i = 0; i < 55; i++) fl.push(mk(false)); tick(); }
    }, 900);
  } catch (e) {}
})();
