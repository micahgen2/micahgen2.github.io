/* Shared site features: dark-pink theme toggle, back-to-top, reading
   progress + reading time on blog posts, copy buttons, blog filter,
   and the /search page. No dependencies, no tracking, textContent only
   for anything dynamic so nothing here can inject markup. */
(function () {
  'use strict';

  var THEME_KEY = 'micah-theme';

  function saveTheme(theme) {
    try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode etc. */ }
  }
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#24121d' : '#f9dbe7');
  }

  /* ---- theme toggle ---- */
  (function themeToggle() {
    var header = document.querySelector('header.panel');
    if (!header) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';
    function sync() {
      var dark = currentTheme() === 'dark';
      btn.textContent = dark ? '☀️ light pink' : '🌙 dark pink';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light pink theme' : 'Switch to dark pink theme');
    }
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
      sync();
    });
    header.insertBefore(btn, header.firstChild);
    applyTheme(currentTheme());
    sync();
  })();

  /* ---- back to top ---- */
  (function backToTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.textContent = '↑ top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    document.body.appendChild(btn);
    var ticking = false;
    function update() {
      ticking = false;
      btn.classList.toggle('visible', window.scrollY > 600);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ---- reading progress + reading time (blog posts) ---- */
  (function readingAids() {
    var isPost = /^\/blog\/.+/.test(window.location.pathname);
    if (!isPost) return;
    var bar = document.createElement('div');
    bar.className = 'reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + pct + ')';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    var slot = document.querySelector('.reading-time');
    var main = document.querySelector('main');
    if (slot && main) {
      var words = (main.textContent || '').trim().split(/\s+/).filter(Boolean).length;
      var mins = Math.max(1, Math.round(words / 200));
      slot.textContent = '📖 about ' + mins + (mins === 1 ? ' minute' : ' minutes') + ' to read';
    }
  })();

  /* ---- copy buttons: <button data-copy-url> or data-copy-text="..." ---- */
  (function copyButtons() {
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    document.querySelectorAll('[data-copy-url], [data-copy-text]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.hasAttribute('data-copy-url')
          ? window.location.href
          : btn.getAttribute('data-copy-text');
        var statusId = btn.getAttribute('data-copy-status');
        var status = statusId ? document.getElementById(statusId) : null;
        function done(ok) {
          if (status) status.textContent = ok ? 'copied uwu :3' : 'copy failed — here it is: ' + text;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        } else {
          done(fallbackCopy(text));
        }
      });
    });
  })();

  /* ---- blog post filter ---- */
  (function blogFilter() {
    var input = document.getElementById('blog-search');
    if (!input) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('.post-card'));
    var count = document.getElementById('blog-search-count');
    var empty = document.getElementById('blog-no-results');
    var clear = document.getElementById('blog-search-clear');
    function apply() {
      var terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      cards.forEach(function (card) {
        var hay = ((card.getAttribute('data-search') || '') + ' ' + card.textContent).toLowerCase();
        var match = terms.every(function (t) { return hay.indexOf(t) !== -1; });
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (count) {
        count.textContent = terms.length
          ? shown + ' of ' + cards.length + (cards.length === 1 ? ' post' : ' posts') + ' match'
          : cards.length + (cards.length === 1 ? ' post' : ' posts') + ' total';
      }
      if (empty) empty.hidden = shown !== 0;
      if (clear) clear.hidden = !input.value;
    }
    input.addEventListener('input', apply);
    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        apply();
        input.focus();
      });
    }
    apply();
  })();

  /* ---- site search page ---- */
  (function siteSearch() {
    var input = document.getElementById('site-search');
    var results = document.getElementById('search-results');
    if (!input || !results || !Array.isArray(window.MICAH_SEARCH_INDEX)) return;
    var count = document.getElementById('site-search-count');
    var clear = document.getElementById('site-search-clear');
    var index = window.MICAH_SEARCH_INDEX.filter(function (item) {
      return item && typeof item.title === 'string' && typeof item.url === 'string' && item.url.charAt(0) === '/';
    });
    function render() {
      var terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var matches = index.filter(function (item) {
        if (!terms.length) return true;
        var hay = (item.title + ' ' + (item.kind || '') + ' ' + (item.description || '') + ' ' + (item.keywords || '')).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      results.textContent = '';
      if (!matches.length) {
        var none = document.createElement('p');
        none.className = 'center small';
        none.textContent = 'nothing matched that — try fewer words uwu';
        results.appendChild(none);
      }
      matches.forEach(function (item) {
        var card = document.createElement('div');
        card.className = 'card search-result';
        var kind = document.createElement('p');
        kind.className = 'search-kind';
        kind.textContent = item.kind || 'page';
        var h = document.createElement('h3');
        var a = document.createElement('a');
        a.href = item.url;
        a.textContent = item.title;
        h.appendChild(a);
        card.appendChild(kind);
        card.appendChild(h);
        if (item.description) {
          var p = document.createElement('p');
          p.textContent = item.description;
          card.appendChild(p);
        }
        results.appendChild(card);
      });
      if (count) {
        count.textContent = terms.length
          ? matches.length + ' result' + (matches.length === 1 ? '' : 's')
          : 'showing everything — ' + matches.length + ' pages and sections';
      }
      if (clear) clear.hidden = !input.value;
      try {
        var url = new URL(window.location.href);
        if (input.value.trim()) url.searchParams.set('q', input.value.trim());
        else url.searchParams.delete('q');
        window.history.replaceState(null, '', url);
      } catch (e) { /* file:// etc. */ }
    }
    input.addEventListener('input', render);
    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        render();
        input.focus();
      });
    }
    try {
      var q = new URLSearchParams(window.location.search).get('q');
      if (q) input.value = q;
    } catch (e) { /* ignore */ }
    render();
  })();

  /* ---- "/" focuses search, Esc clears it, like every good site ---- */
  document.addEventListener('keydown', function (e) {
    var target = e.target;
    var tag = target && target.tagName;
    var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable);
    if (e.key === 'Escape' && target && target.hasAttribute && target.hasAttribute('data-search-input') && target.value) {
      target.value = '';
      target.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || inField) return;
    var input = document.querySelector('[data-search-input]');
    e.preventDefault();
    if (input) {
      input.focus();
    } else if (window.location.pathname !== '/search') {
      window.location.href = '/search';
    }
  });
})();
