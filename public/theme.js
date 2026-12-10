// Light and dark theme toggle. Loaded from the site's own origin to fit the CSP (script-src 'self').
// Runs in <head> so a saved choice applies before the first paint.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}

  function current() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function apply(next, btn) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label(btn);
  }

  function label(btn) {
    btn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  function init() {
    reveal();
    lens();
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    label(btn);
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || still) { apply(next, btn); return; }

      // The new colors wash in as a circle that grows from the button until it covers the screen.
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + r.height / 2;
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { apply(next, btn); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 750, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    });
  }

  // Home page (Bold layout): each section fades up as it scrolls into view.
  // Sections already on screen show at once. Skipped when the visitor asks for less motion.
  function reveal() {
    if (!document.querySelector('main.bold')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    var secs = Array.prototype.slice.call(document.querySelectorAll('main.bold > section'));
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight) s.classList.add('in'); });
    root.classList.add('rv-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  // Home page (Bold layout): a glass lens slides to the certification under the pointer or keyboard focus.
  // Only for a mouse or trackpad; the lens jumps instead of sliding when the visitor asks for less motion.
  function lens() {
    var list = document.querySelector('main.bold .certs');
    if (!list || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var el = document.createElement('span');
    el.className = 'lens';
    el.setAttribute('aria-hidden', 'true');
    list.appendChild(el);
    function to(li) {
      el.style.setProperty('--lens-y', li.offsetTop + 'px');
      el.style.setProperty('--lens-h', li.offsetHeight + 'px');
      el.classList.add('on');
    }
    list.addEventListener('pointerover', function (e) { var li = e.target.closest('li'); if (li) to(li); });
    list.addEventListener('pointerleave', function () { el.classList.remove('on'); });
    list.addEventListener('focusin', function (e) { var li = e.target.closest('li'); if (li) to(li); });
    list.addEventListener('focusout', function () { el.classList.remove('on'); });
  }

  // For anyone who opens the console.
  if (location.pathname === '/' && window.console) console.log('pr-flagd: listening on 0x7a69 | route: /{port}/');

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
