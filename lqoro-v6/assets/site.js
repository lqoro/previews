// Ladder Leads v6: small progressive enhancements. The page works fully without this file.
(function () {
  'use strict';
  var SMS = 'sms:+16826838963?&body=';
  var BASE = "Hi Lenny, I'd like a free preview. My business name is: ";

  // 1. Name field: puts the visitor's business name on the example phone and into every Text link.
  var input = document.getElementById('bizname');
  var nameEls = document.querySelectorAll('[data-bizname]');
  var initialEls = document.querySelectorAll('[data-initial]');
  var smsLinks = document.querySelectorAll('[data-sms]');
  if (input) {
    var form = input.form;
    var update = function () {
      var name = input.value.replace(/\s+/g, ' ').trim();
      var shown = name || 'Your Business';
      nameEls.forEach(function (el) { el.textContent = shown; });
      initialEls.forEach(function (el) { el.textContent = shown.charAt(0).toUpperCase(); });
      smsLinks.forEach(function (a) { a.href = SMS + encodeURIComponent(BASE + name); });
    };
    input.addEventListener('input', update);
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); input.blur(); });
    update();
  }

  // 2. Trade picker: CSS swaps the example; this announces the change to screen readers.
  var status = document.getElementById('trade-status');
  document.querySelectorAll('input[name="trade"]').forEach(function (r) {
    r.addEventListener('change', function () {
      if (status && r.checked) status.textContent = 'Showing the ' + r.value + ' example homepage.';
    });
  });

  // 3. Phone dock steps aside while any field has focus, so it never sits over the keyboard.
  var dock = document.querySelector('.dock');
  if (dock) {
    document.addEventListener('focusin', function (e) {
      if (e.target.matches('input, textarea, select')) dock.classList.add('is-away');
    });
    document.addEventListener('focusout', function () { dock.classList.remove('is-away'); });
  }

  // 4. Gentle entrances for content below the first screen. Skipped when reduced motion is set.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var items = document.querySelectorAll('.cell, .grow__item, .trade__text, .reply, .price__in, .close__tile');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el, i) {
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it be
    el.classList.add('rise');
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
    io.observe(el);
  });
})();
