// MAREA — RED LINE interactions
(function () {
  'use strict';

  // Preloader
  var pre = document.getElementById('preloader');
  function liftPreloader() {
    if (pre && !pre.classList.contains('done')) pre.classList.add('done');
  }
  if (/[?&]nopre\b/.test(location.search) && pre) pre.style.display = 'none';
  if (/[?&]flat\b/.test(location.search)) document.documentElement.classList.add('flat');
  window.addEventListener('load', function () { setTimeout(liftPreloader, 700); });
  setTimeout(liftPreloader, 2600); // hard fallback

  // Nav state
  var nav = document.getElementById('nav');
  function onScrollNav() {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  // Hero parallax (mouse / touch drag)
  var hero = document.getElementById('hero');
  var layers = hero.querySelectorAll('[data-depth]');
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  function loop() {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    layers.forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-depth')) || 0;
      el.style.transform = 'translate3d(' + (cx * d) + 'px,' + (cy * d) + 'px,0)';
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop);
    else raf = null;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5);
    ty = ((e.clientY - r.top) / r.height - 0.5);
    kick();
  });
  hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });

  // Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Count-up specs
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      var el = en.target;
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var t0 = null, dur = 1400;
      el.textContent = (0).toFixed(dec);
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.spec-num').forEach(function (el) { cio.observe(el); });

  // Join form
  var form = document.getElementById('joinForm');
  var done = document.getElementById('joinDone');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('joinEmail').value.trim();
    if (!email) return;
    try { localStorage.setItem('marea-grid-email', email); } catch (err) {}
    form.hidden = true;
    done.hidden = false;
  });
})();
