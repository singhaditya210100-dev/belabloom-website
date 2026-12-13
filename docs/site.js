// Site-wide behaviour, loaded on every page through the head block from tools/seo.mjs:
//   1. On pages with a full-screen hero, the nav is see-through until the visitor scrolls.
//   2. On small screens the menu opens from a button.
//   3. Blocks below the first screen fade and sharpen into view as they are scrolled to.
// Everything is visible and reachable without this script: the menu falls back to a strip that scrolls sideways.
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var nav = document.querySelector('.site-nav');
    if (nav && document.querySelector('.hero')) {
      var setNav = function () { nav.classList.toggle('at-top', window.scrollY < 40); };
      setNav();
      window.addEventListener('scroll', setNav, { passive: true });
    }

    // On small screens the menu opens from a button (styles.css shows it at 1120px and narrower).
    var list = nav && nav.querySelector('.nav-primary');
    var inner = nav && nav.querySelector('.nav-inner');
    if (list && inner) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-toggle';
      btn.innerHTML = '<span></span><span></span><span></span>';
      if (!list.id) list.id = 'site-menu';
      btn.setAttribute('aria-controls', list.id);
      var setOpen = function (open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      };
      setOpen(false);
      // The links that sit beside the menu on wide screens (Careers) join the list on small ones.
      [].forEach.call(nav.querySelectorAll('.nav-actions .nav-sec-link'), function (a) {
        var li = document.createElement('li');
        li.className = 'nav-extra';
        var copy = a.cloneNode(true);
        copy.className = a.classList.contains('active') ? 'active' : '';
        li.appendChild(copy);
        list.appendChild(li);
      });
      inner.appendChild(btn);
      nav.classList.add('has-toggle');
      btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
      list.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
      document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) setOpen(false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
      });
      window.addEventListener('resize', function () { if (window.innerWidth > 1120) setOpen(false); });
    }

    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window)) return;

    var blocks = document.querySelectorAll([
      '.trio-card', '.band', '.values > div', '.explore-left', '.explore-links',
      '.feature-img', '.feature-text', '.cards-title', '.card-item',
      '.section-eyebrow', '.section-title', '.stat-cell', '.service-row',
      '.svc-point', '.process-step', '.locality', '.pest-link', '.zone-grid > div',
      '.prose > *', '.faq details', '.split > *',
      '.proj-head', '.proj-grid a',
      '.cta-bleed h2', '.cta-sub', '.cta-actions', '.cta-info > div',
    ].join(','));

    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        seen.unobserve(el);
        // Once the block has faded in, drop the reveal classes and the stagger delay.
        // Left in place, the delay also held back every later hover effect on the block.
        setTimeout(function () {
          el.classList.remove('reveal', 'in');
          el.style.transitionDelay = '';
        }, (parseFloat(el.style.transitionDelay) || 0) + 900);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    var fold = window.innerHeight * 0.92;
    var row = 0;
    var lastTop = null;
    blocks.forEach(function (el) {
      // Reveal the outermost matching block only, and leave the first screen alone so nothing flashes.
      if (el.parentElement && el.parentElement.closest('.reveal')) return;
      var top = el.getBoundingClientRect().top;
      if (top < fold) return;
      // Blocks on the same row come in one after another.
      row = lastTop !== null && Math.abs(top - lastTop) < 4 ? row + 1 : 0;
      lastTop = top;
      el.style.transitionDelay = Math.min(row, 4) * 90 + 'ms';
      el.classList.add('reveal');
      seen.observe(el);
    });
  });
})();
