    // =========================================================================
    // TERMINAL WIDGET LOGIC
    // =========================================================================
    // --- PURE TERMINAL LOGIC (no DOM access; unit-tested in Node) ---
    const TERM_HELP = [
      "available commands:",
      "  neofetch   — system summary",
      "  whoami     — who is micah",
      "  services   — what the homelab runs",
      "  hobbies    — off-duty stuff",
      "  projects   — featured projects",
      "  repos      — featured open-source repos",
      "  contact    — how to reach micah",
      "  sudo       — try it",
      "  portal     — ???",
      "  palette    — open the command palette (ctrl+k)",
      "  clear      — clear the terminal",
      "  help       — show this list"
    ].join("\n");

    const TERM_PROJECTS = [
      "featured projects:",
      "  Game Mechanics & Sandboxes — Unity + C# + Lua (private repos for now)",
      "  Rec Room Revival — from-scratch backend replacing Photon (see Spotlight)",
      "  Private Homelab & Storage Node — 48TB encrypted ZFS pool",
      "  Automation & System Utilities — wtfnet + usb-flasher",
      "  Arch Linux Workstation Config — dotfiles + pacgui"
    ].join("\n");

    const TERM_REPOS = [
      "featured repos (github.com/micahgen2):",
      "  vmforge, WinLinuxTerm, pacgui, SysMonCSharp, usb-flasher,",
      "  aethercord, wtfnet, zentube-desktop, aether-spotify,",
      "  SysMon, LegacyAppInstaller",
      "star counts + updated dates update live on the cards below."
    ].join("\n");

    const TERM_CONTACT = [
      "email:   micah@patrick-gentry.net",
      "discord: @micahgen2",
      "github:  github.com/micahgen2"
    ].join("\n");

    function escapeHtml(str) {
      return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    // Returns the HTML to print, or null for `clear`.
    function termResponse(cmd) {
      const c = String(cmd).trim().toLowerCase();
      if (c === "") return "";
      if (c === "clear") return null;
      if (c === "neofetch" || c === "whoami" || c === "services" || c === "hobbies") return terminalData[c];
      if (c === "help") return '<div class="term-out" style="white-space: pre-wrap;">' + TERM_HELP + "</div>";
      if (c === "projects") return '<div class="term-out" style="white-space: pre-wrap;">' + TERM_PROJECTS + "</div>";
      if (c === "repos") return '<div class="term-out" style="white-space: pre-wrap;">' + TERM_REPOS + "</div>";
      if (c === "contact") return '<div class="term-out" style="white-space: pre-wrap;">' + TERM_CONTACT + "</div>";
      if (c === "sudo") return '<div class="term-out">micah is not in the sudoers file. This incident will be reported to Micah.</div>';
      if (c === "portal") return "<div class=\"term-out\">The cake is a lie.<br>Now you're thinking with portals.</div>";
      return '<div class="term-out">command not found: ' + escapeHtml(cmd.trim()) + " — type 'help'</div>";
    }
    // --- END PURE TERMINAL LOGIC ---

    const terminalData = {
      neofetch: `
        <div style="display: flex; gap: 1rem; align-items: flex-start; flex-wrap: wrap;">
          <div style="color: var(--accent); font-weight: bold; line-height: 1.2; font-family: monospace; white-space: pre;">      /\\
     /  \\
    /    \\
   /      \\
  /   ,,   \\
 /   |  |   \\
/_-''    ''-\\</div>
          <div style="flex: 1; min-width: 200px;">
            <div class="term-row"><span class="term-key">micah@homelab</span></div>
            <div style="border-bottom: 1px dashed var(--border-subtle); margin-bottom: 0.4rem;"></div>
            <div class="term-row"><span class="term-key">OS:</span> <span class="term-val">Arch Linux x86_64</span></div>
            <div class="term-row"><span class="term-key">Host:</span> <span class="term-val">Ryzen Homelab Server</span></div>
            <div class="term-row"><span class="term-key">Kernel:</span> <span class="term-val">6.x.x-zen</span></div>
            <div class="term-row"><span class="term-key">Uptime:</span> <span class="term-val">42 days, 7 hours</span></div>
            <div class="term-row"><span class="term-key">Shell:</span> <span class="term-val">zsh 5.9</span></div>
            <div class="term-row"><span class="term-key">WM / DE:</span> <span class="term-val">Tiling WM + Wayland</span></div>
            <div class="term-row"><span class="term-key">Memory:</span> <span class="term-val">32GiB ECC DDR4</span></div>
            <div class="term-row"><span class="term-key">Storage:</span> <span class="term-val">48TB ZFS Pool</span></div>
          </div>
        </div>
        <div class="term-row"><span style="color: #34d399;">micah@homelab:~$</span> <span class="term-val">echo "Ready to build"</span></div>
        <div class="term-row"><span class="term-val">Ready to build</span></div>
        <div class="term-prompt">
          <span>micah@homelab:~$</span> <span class="term-cursor"></span>
        </div>
      `,
      whoami: `
        <div style="margin-bottom: 0.75rem;">
          <span style="color: #34d399; font-weight: bold;">[IDENTIFICATION]</span>
        </div>
        <div class="term-row"><span class="term-key">Name:</span> <span class="term-val">Micah Gentry</span></div>
        <div class="term-row"><span class="term-key">Role:</span> <span class="term-val">Student, Developer & Sysadmin</span></div>
        <div class="term-row"><span class="term-key">Passions:</span> <span class="term-val">C#, Lua, Game Mechanics, Homelabs</span></div>
        <div class="term-row"><span class="term-key">Status:</span> <span class="term-val">Exploring new systems & compiling code</span></div>
        <div class="term-row"><span class="term-key">Location:</span> <span class="term-val">United States (Local time active)</span></div>
        <div class="term-prompt">
          <span>micah@homelab:~$</span> <span class="term-cursor"></span>
        </div>
      `,
      services: `
        <div style="margin-bottom: 0.5rem; color: var(--accent); font-weight: bold;">
          [RUNNING CONTAINERS - DOCKER PS]
        </div>
        <div class="term-row"><span class="term-key">forgejo/git:</span> <span class="term-val" style="color: #34d399;">● UP (port 3000)</span></div>
        <div class="term-row"><span class="term-key">caddy/proxy:</span> <span class="term-val" style="color: #34d399;">● UP (port 80, 443 - TLS auto)</span></div>
        <div class="term-row"><span class="term-key">wireguard:</span> <span class="term-val" style="color: #34d399;">● UP (port 51820/udp)</span></div>
        <div class="term-row"><span class="term-key">zfs-scrub:</span> <span class="term-val" style="color: #34d399;">● Periodic (Healthy 0 errors)</span></div>
        <div class="term-row"><span class="term-key">metrics:</span> <span class="term-val" style="color: #34d399;">● UP (node_exporter)</span></div>
        <div class="term-prompt">
          <span>micah@homelab:~$</span> <span class="term-cursor"></span>
        </div>
      `,
      hobbies: `
        <div style="margin-bottom: 0.5rem; color: #f59e0b; font-weight: bold;">
          [PERSONAL INTERESTS]
        </div>
        <div class="term-row"><span class="term-key">Gamedev:</span> <span class="term-val">Unity, C#, Lua physics sandboxes</span></div>
        <div class="term-row"><span class="term-key">Hardware:</span> <span class="term-val">Custom PC builds, NAS optimization</span></div>
        <div class="term-row"><span class="term-key">Baking:</span> <span class="term-val">Artisan Sourdough</span></div>
        <div class="term-row"><span class="term-key">Animals:</span> <span class="term-val">1 dog, multiple cats</span></div>
        <div class="term-row"><span class="term-key">Weather:</span> <span class="term-val">Rainstorms & thunder</span></div>
        <div class="term-prompt">
          <span>micah@homelab:~$</span> <span class="term-cursor"></span>
        </div>
      `
    };

    // Terminal DOM wiring — tabs run the matching command, the input line
    // runs anything the visitor types. Output scrolls like a real terminal.
    const termBody = document.getElementById('terminal-content');
    const termInput = document.getElementById('term-input');
    const termForm = document.getElementById('term-form');

    function termPrint(html) {
      if (!html) return;
      termBody.insertAdjacentHTML('beforeend', html);
      termBody.scrollTop = termBody.scrollHeight;
    }

    function execTermCommand(rawCmd) {
      const cmd = rawCmd.trim();
      if (!cmd) return;
      termPrint('<div class="term-row"><span style="color: #34d399;">micah@homelab:~$</span> <span class="term-val">' + escapeHtml(cmd) + '</span></div>');
      if (cmd === 'palette') { openPalette(); return; }
      const out = termResponse(cmd);
      if (out === null) { termBody.innerHTML = ''; return; }
      termPrint(out);
    }

    function switchTermTab(tabName) {
      document.querySelectorAll('.term-tab').forEach(function (btn) {
        btn.classList.toggle('active', btn.textContent.trim() === tabName);
      });
      termBody.innerHTML = '';
      const out = termResponse(tabName);
      if (out) termPrint(out);
      // termPrint() scrolls to the bottom (right for typed output); a fresh
      // tab should start at the top so the first line is fully visible.
      termBody.scrollTop = 0;
      if (termInput) termInput.focus({ preventScroll: true });
    }

    if (termForm) {
      termForm.addEventListener('submit', function (e) {
        e.preventDefault();
        execTermCommand(termInput.value);
        termInput.value = '';
        termInput.focus();
      });
    }

    const termCard = document.querySelector('.terminal-card');
    if (termCard && termInput) {
      termCard.addEventListener('click', function () { termInput.focus(); });
    }

    // Initialize Default Tab (replaces the static no-JS fallback content)
    switchTermTab('neofetch');

    // =========================================================================
    // CLIPBOARD & TOAST NOTIFICATION
    // =========================================================================
    function copyContact(type, text) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(type === 'email' ? 'Email copied to clipboard!' : 'Discord handle copied!');
      }).catch(() => {
        showToast('Copied: ' + text);
      });
    }

    function showToast(message) {
      const toast = document.getElementById('toast');
      const msg = document.getElementById('toast-message');
      msg.textContent = message;
      toast.classList.add('show');
      
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    }

    // =========================================================================
    // ACCENT COLOR THEME PICKER & LOCALSTORAGE
    // =========================================================================
    const THEME_NAMES = { default: 'Cyan', emerald: 'Emerald', violet: 'Violet', amber: 'Amber', rose: 'Rose' };
    const THEME_HEX = { default: '#38bdf8', emerald: '#10b981', violet: '#a855f7', amber: '#f59e0b', rose: '#f43f5e' };
    const themePickerBtn = document.getElementById('theme-picker-btn');
    const themeMenu = document.getElementById('theme-menu');
    const themeNameEl = document.getElementById('theme-name');
    const themeDotEl = document.getElementById('theme-dot');
    const savedTheme = localStorage.getItem('micah_theme') || 'default';

    function applyTheme(theme) {
      if (!THEME_NAMES[theme]) theme = 'default';
      if (theme === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
      document.querySelectorAll('.theme-option').forEach(function (opt) {
        const isActive = opt.getAttribute('data-theme-set') === theme;
        opt.classList.toggle('active', isActive);
        const check = opt.querySelector('.theme-check');
        if (check) check.textContent = isActive ? '✓' : '';
      });
      if (themeNameEl) themeNameEl.textContent = THEME_NAMES[theme];
      if (themeDotEl) themeDotEl.style.background = THEME_HEX[theme];
      localStorage.setItem('micah_theme', theme);
    }

    if (themePickerBtn && themeMenu) {
      themePickerBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        const open = themeMenu.hidden;
        themeMenu.hidden = !open;
        themePickerBtn.setAttribute('aria-expanded', String(open));
      });
      themeMenu.querySelectorAll('.theme-option').forEach(function (opt) {
        opt.addEventListener('click', function () {
          applyTheme(opt.getAttribute('data-theme-set'));
          themeMenu.hidden = true;
          themePickerBtn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', function (e) {
        if (!themeMenu.hidden && !e.target.closest('#theme-picker')) {
          themeMenu.hidden = true;
          themePickerBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !themeMenu.hidden) {
          themeMenu.hidden = true;
          themePickerBtn.setAttribute('aria-expanded', 'false');
          themePickerBtn.focus();
        }
      });
    }

    applyTheme(savedTheme);

    // =========================================================================
    // DYNAMIC YEAR
    // =========================================================================
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // =========================================================================
    // LIVE GITHUB STATS — stars & updated dates, refreshed on every visit
    // Public API, no token needed. The static values in the HTML stay as the
    // fallback: if this fetch fails, rate-limits, or the visitor is offline,
    // nothing on the page changes.
    // =========================================================================
    // GitHub language colors (linguist palette, subset)
    const LANG_COLORS = { 'C#': '#178600', 'Python': '#3572A5', 'TypeScript': '#3178c6', 'Swift': '#F05138', 'Lua': '#000080', 'JavaScript': '#f1e05a', 'HTML': '#e34c26', 'CSS': '#563d7c', 'Shell': '#89e051', 'Go': '#00ADD8', 'Rust': '#dea584', 'C++': '#f34b7d', 'C': '#555555', 'Java': '#b07219', 'Kotlin': '#A97BFF', 'Ruby': '#701516' };

    (function refreshGitHubStats() {
      fetch('https://api.github.com/users/micahgen2/repos?per_page=100')
        .then(function (res) {
          if (!res.ok) throw new Error('GitHub API ' + res.status);
          return res.json();
        })
        .then(function (repos) {
          if (!Array.isArray(repos)) return;

          var byName = {};
          repos.forEach(function (r) { byName[r.name] = r; });

          document.querySelectorAll('.repo-meta').forEach(function (meta) {
            var card = meta.closest('article.project-card');
            if (!card) return;
            var title = card.querySelector('.project-title');
            if (!title) return;
            var repo = byName[title.textContent.trim()];
            if (!repo) return;
            var formatted = new Date(repo.updated_at).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric'
            });
            meta.textContent = 'Updated ' + formatted + ' \u00b7 \u2605 ' + repo.stargazers_count;

            // Primary language dot + name, from the same API response.
            var langEl = card.querySelector('.repo-lang');
            if (langEl && repo.language) {
              var dot = langEl.querySelector('.lang-dot');
              var label = langEl.querySelector('.lang-name');
              if (dot) dot.style.background = LANG_COLORS[repo.language] || '#8b949e';
              if (label) label.textContent = repo.language;
            }
          });

          // Count only his own repos, not forks (matches the static "14").
          var ownRepos = repos.filter(function (r) { return !r.fork; }).length;
          document.querySelectorAll('.hero-stats span').forEach(function (span) {
            if (span.textContent.indexOf('public repos') !== -1) {
              var strong = span.querySelector('strong');
              if (strong) strong.textContent = ownRepos;
            }
          });
        })
        .catch(function (err) {
          console.warn('Live GitHub stats unavailable, keeping static values.', err);
        });
    })();

    // =========================================================================
    // BOT LOGGER — recent crawlers on this site (optional)
    // BOTLOG_ENDPOINT: public HTTPS URL of the primary botlog server (no
    // trailing slash), e.g. "https://oracle-vm.tail23e5cd.ts.net". This is
    // the Linux box — always on. Same hosting as the old uptime endpoint:
    // python botlog.py + Tailscale Funnel. Leave it "" (disabled) until
    // the endpoint is running — the beacon and the panel both no-op when
    // it is empty.
    // BOTLOG_ENDPOINT_FALLBACK: the Windows PC's funnel URL, e.g.
    // "https://my-pc.tail23e5cd.ts.net". The crawlers panel falls back to
    // it when the primary is down. The beacon and og:image only ever hit
    // the primary — leave the fallback "" if the Windows box isn't running
    // the logger.
    // See workspace/your_files/bot-logger/README.md. The JS beacon only
    // sees crawlers that run JavaScript (Googlebot, Bingbot, Applebot);
    // link-preview fetchers (Twitterbot etc.) are caught by /og.png,
    // which is why og:image points at the endpoint (Step 2 below).
    // =========================================================================
    const BOTLOG_ENDPOINT = 'https://desktop-tbmlhbe.tail23e5cd.ts.net';
    const BOTLOG_ENDPOINT_FALLBACK = '';

    // --- Bot beacon: one fire-and-forget POST per page load. The payload
    // is sent as text/plain on purpose — that keeps it a CORS "simple"
    // request, so no preflight can drop the beacon. The server reads the
    // user-agent from the header; the body only carries path + referrer.
    // Best-effort: any failure is swallowed, the page never notices.
    // Fires at the primary only — sendBeacon can't report failure, so
    // there is no fallback here.
    (function sendBotBeacon() {
      if (!BOTLOG_ENDPOINT) return;
      const base = BOTLOG_ENDPOINT.endsWith('/') ? BOTLOG_ENDPOINT.slice(0, -1) : BOTLOG_ENDPOINT;
      try {
        const payload = JSON.stringify({ path: window.location.pathname, ref: document.referrer || '' });
        if (navigator.sendBeacon) {
          navigator.sendBeacon(base + '/beacon', new Blob([payload], { type: 'text/plain' }));
        } else {
          fetch(base + '/beacon', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: payload, keepalive: true }).catch(function () {});
        }
      } catch (e) { /* beacon is best-effort */ }
    })();

    // --- Recent crawlers panel: fetches '/bots' from the primary, and
    // falls back to the Windows endpoint when the primary is down or has
    // no visits yet. Renders the last 8 bot visits. Stays hidden when
    // both are down or empty — no fake data.
    (function fetchBotLog() {
      const bases = [BOTLOG_ENDPOINT, BOTLOG_ENDPOINT_FALLBACK].map(function (u) { return (u || '').replace(/\/$/, ''); }).filter(Boolean);
      if (!bases.length) return;
      const panel = document.getElementById('botlog-panel');
      const title = document.getElementById('botlog-title');
      const summary = document.getElementById('botlog-summary');
      const list = document.getElementById('botlog-list');
      if (!panel || !list) return;
      function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
      function when(ts) { try { const d = new Date(ts); return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
      function render(data) {
        if (title) title.textContent = 'recent crawlers · ' + data.total_bot_visits + ' logged';
        if (summary && data.summary) {
          summary.textContent = Object.keys(data.summary).slice(0, 4).map(function (n) { return n + ' ×' + data.summary[n].count; }).join(' · ');
        }
        list.innerHTML = data.visits.map(function (v) {
          return '<li><span>' + esc(v.bot || 'unknown') + (v.verified === false ? ' (unverified)' : '') + ' · ' + esc(v.path || '/') + '</span><span class="botlog-when">' + esc(when(v.ts)) + '</span></li>';
        }).join('');
        panel.hidden = false;
      }
      function tryBase(i) {
        if (i >= bases.length) return; // both down — panel stays hidden
        let timeoutId = null;
        const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        if (controller) timeoutId = setTimeout(function () { controller.abort(); }, 5000);
        fetch(bases[i] + '/bots?n=8', controller ? { signal: controller.signal } : undefined)
          .then(function (res) { if (!res.ok) throw new Error('status ' + res.status); return res.json(); })
          .then(function (data) {
            if (timeoutId) clearTimeout(timeoutId);
            if (!data || data.status !== 'ok' || !data.visits || !data.visits.length) { tryBase(i + 1); return; }
            render(data);
          })
          .catch(function () { if (timeoutId) clearTimeout(timeoutId); tryBase(i + 1); });
      }
      tryBase(0);
    })();
    (function typeRoles() {
      const el = document.getElementById('role-typer');
      if (!el) return;
      const roles = ['dev // sysadmin // builder', 'kernel hacker', 'homelabber', 'game dev'];
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = roles[0]; return; }
      let roleIdx = 0, charIdx = roles[0].length, deleting = true;
      function tick() {
        if (deleting) {
          charIdx--;
          el.textContent = roles[roleIdx].slice(0, charIdx);
          if (charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % roles.length; setTimeout(tick, 350); return; }
          setTimeout(tick, 35);
        } else {
          charIdx++;
          el.textContent = roles[roleIdx].slice(0, charIdx);
          if (charIdx === roles[roleIdx].length) { deleting = true; setTimeout(tick, 2200); return; }
          setTimeout(tick, 55);
        }
      }
      setTimeout(tick, 2200);
    })();

    // =========================================================================
    // CRT MODE TOGGLE (persisted in localStorage)
    // =========================================================================
    (function crtMode() {
      const btn = document.getElementById('crt-toggle');
      const overlay = document.getElementById('crt-overlay');
      if (!btn || !overlay) return;
      const saved = localStorage.getItem('micah_crt') === '1';
      function applyCRT(on) {
        document.documentElement.classList.toggle('crt', on);
        overlay.hidden = !on;
        btn.setAttribute('aria-pressed', String(on));
        localStorage.setItem('micah_crt', on ? '1' : '0');
      }
      btn.addEventListener('click', function () { applyCRT(!document.documentElement.classList.contains('crt')); });
      applyCRT(saved);
    })();

    // =========================================================================
    // BOOT SEQUENCE — quick GRUB/BIOS-style lines, ~1s, skippable, never blocks
    // =========================================================================
    (function bootSequence() {
      const screen = document.getElementById('boot-screen');
      const pre = document.getElementById('boot-lines');
      if (!screen || !pre) return;
      function finish() {
        if (!screen.parentNode) return;
        screen.classList.add('done');
        setTimeout(function () { if (screen.parentNode) screen.parentNode.removeChild(screen); }, 300);
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
      const lines = [
        'sudoOS boot v2.6.17 — micah@homelab',
        '[  OK  ] mounted /dev/zfs/pool (48TB, encrypted)',
        '[  OK  ] reached target network-online.target',
        '[  OK  ] started caddy.service — reverse proxy',
        '[  OK  ] started wireguard.service — mesh vpn',
        '[  OK  ] reached target graphical interface',
        '',
        'starting micahgen2.github.io ...'
      ];
      let i = 0, done = false;
      const iv = setInterval(function () {
        if (i >= lines.length) { clearInterval(iv); setTimeout(finish, 250); return; }
        pre.textContent += lines[i] + "\n";
        i++;
      }, 90);
      const skip = function () {
        if (done) return;
        done = true;
        clearInterval(iv);
        finish();
      };
      screen.addEventListener('click', skip);
      document.addEventListener('keydown', skip, { once: true });
      setTimeout(skip, 2500); // hard cap: never block content
    })();

    // =========================================================================
    // SCROLL REVEAL (IntersectionObserver, subtle)
    // =========================================================================
    (function revealOnScroll() {
      const targets = document.querySelectorAll('main section, .project-card, .fact-card, .stack-category, .uses-card, .buildlog-entry, .timeline-item');
      if (!targets.length) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        targets.forEach(function (el) { el.classList.add('revealed'); });
        return;
      }
      targets.forEach(function (el) { el.classList.add('reveal'); });
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('revealed'); io.unobserve(entry.target); }
        });
      }, { threshold: 0.08 });
      targets.forEach(function (el) { io.observe(el); });
    })();

    // =========================================================================
    // HERO NETWORK CANVAS — drifting nodes = homelab services
    // =========================================================================
    (function heroNet() {
      const canvas = document.getElementById('hero-net');
      if (!canvas || !canvas.getContext) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ctx = canvas.getContext('2d');
      const labels = ['caddy', 'git', 'zfs', 'wireguard', 'docker', 'vpn', 'nas', 'proxy'];
      let nodes = [], raf = null, w = 0, h = 0, accent = '56, 189, 248';
      function readAccent() {
        accent = (getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb') || '56, 189, 248').trim();
      }
      function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = rect.width; h = rect.height;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function seed() {
        nodes = labels.map(function (label) {
          return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, label: label };
        });
      }
      function draw() {
        ctx.clearRect(0, 0, w, h);
        nodes.forEach(function (n) {
          nodes.forEach(function (m) {
            const dx = n.x - m.x, dy = n.y - m.y, d = Math.hypot(dx, dy);
            if (d > 0 && d < 130) {
              ctx.strokeStyle = 'rgba(' + accent + ',' + (0.14 * (1 - d / 130)).toFixed(3) + ')';
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
            }
          });
        });
        ctx.font = '10px JetBrains Mono, monospace';
        nodes.forEach(function (n) {
          ctx.fillStyle = 'rgba(' + accent + ',0.9)';
          ctx.beginPath(); ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
          ctx.fillText(n.label, n.x + 7, n.y + 3);
        });
      }
      function step() {
        nodes.forEach(function (n) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        });
        draw();
        raf = requestAnimationFrame(step);
      }
      function start() {
        if (raf) return;
        readAccent(); resize(); seed(); draw();
        if (!reduceMotion) raf = requestAnimationFrame(step);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
        else { start(); }
      });
      window.addEventListener('resize', function () { resize(); draw(); });
      start();
    })();

    // =========================================================================
    // HOMELAB RACK — click a unit to see its specs
    // =========================================================================
    (function rackDetail() {
      const units = document.querySelectorAll('.rack-unit');
      const title = document.getElementById('rack-detail-title');
      const text = document.getElementById('rack-detail-text');
      const specs = document.getElementById('rack-detail-specs');
      if (!units.length || !title || !text) return;
      const DETAILS = {
        ryzen: { title: 'Ryzen Server', text: 'The heart of the homelab — main compute and storage node.', specs: 'Ryzen CPU · 32GB ECC RAM · 48TB encrypted ZFS pool' },
        zfs: { title: 'ZFS Storage', text: 'Redundant storage pools with automated encrypted snapshots.', specs: 'RAID-Z arrays · scrub jobs · encrypted snapshots' },
        wireguard: { title: 'WireGuard', text: 'Encrypted mesh tunnel for reaching the homelab from anywhere.', specs: 'UDP mesh · key-based auth' },
        caddy: { title: 'Reverse Proxy — Caddy', text: 'Front door for every service: TLS, routing, and rate limits.', specs: 'Automatic TLS · reverse proxy · rate limits' },
        git: { title: 'Private Git', text: 'Self-hosted repos and webhooks — code stays on his own disks.', specs: 'Self-hosted repos · webhooks' }
      };
      function select(unit) {
        units.forEach(function (u) { u.setAttribute('aria-pressed', u === unit ? 'true' : 'false'); });
        const d = DETAILS[unit.getAttribute('data-unit')];
        if (d) { title.textContent = d.title; text.textContent = d.text; if (specs) specs.textContent = d.specs; }
      }
      units.forEach(function (unit) {
        unit.addEventListener('click', function () { select(unit); });
      });
      select(units[0]);
    })();

    // =========================================================================
    // FILE-TREE NAV — slide-over on mobile, active-section highlight
    // =========================================================================
    (function fileTree() {
      const tree = document.getElementById('file-tree');
      const burger = document.getElementById('hamburger');
      const backdrop = document.getElementById('tree-backdrop');
      if (!tree) return;
      function closeTree() {
        tree.classList.remove('open');
        if (backdrop) backdrop.hidden = true;
        if (burger) burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
      function openTree() {
        tree.classList.add('open');
        if (backdrop) backdrop.hidden = false;
        if (burger) burger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
      if (burger) burger.addEventListener('click', function () {
        if (tree.classList.contains('open')) closeTree(); else openTree();
      });
      if (backdrop) backdrop.addEventListener('click', closeTree);
      tree.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeTree);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeTree();
      });
      const links = Array.prototype.slice.call(tree.querySelectorAll('a[href^="#"]'));
      const sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
      if ('IntersectionObserver' in window && sections.length) {
        const io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id); });
            }
          });
        }, { rootMargin: '-20% 0px -70% 0px' });
        sections.forEach(function (sec) { io.observe(sec); });
      }
    })();

    // =========================================================================
    // PROFESSIONAL POLISH — scroll progress, palette, filters, clock, to-top
    // =========================================================================
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function smoothTo(target) {
      const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });
    }

    // --- Scroll progress + navbar state + back-to-top (one rAF-throttled handler) ---
    (function scrollChrome() {
      const bar = document.getElementById('scroll-progress');
      const nav = document.querySelector('.navbar');
      const toTop = document.getElementById('to-top');
      let ticking = false;
      function update() {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? (window.scrollY / max) * 100 : 0;
        if (bar) bar.style.width = p + '%';
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
        if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
      if (toTop) toTop.addEventListener('click', function () { smoothTo(0); });
    })();

    // --- Footer live clock (his local time, America/New_York) ---
    (function footerClock() {
      const el = document.getElementById('local-time');
      if (!el) return;
      const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      function tick() { try { el.textContent = fmt.format(new Date()) + ' ET'; } catch (e) { el.textContent = new Date().toLocaleTimeString(); } }
      tick();
      setInterval(tick, 1000);
    })();

    // --- Project filters ---
    (function projectFilters() {
      const row = document.getElementById('project-filters');
      if (!row) return;
      const cards = Array.prototype.slice.call(document.querySelectorAll('#projects .project-card[data-cat]'));
      row.addEventListener('click', function (e) {
        const btn = e.target.closest('.filter-chip');
        if (!btn) return;
        row.querySelectorAll('.filter-chip').forEach(function (b) { b.classList.toggle('active', b === btn); });
        const f = btn.getAttribute('data-filter');
        cards.forEach(function (card) {
          card.classList.toggle('is-hidden', f !== 'all' && card.getAttribute('data-cat') !== f);
        });
      });
    })();

    // --- Repo search ---
    (function repoSearch() {
      const input = document.getElementById('repo-search');
      const count = document.getElementById('repo-count');
      if (!input) return;
      const cards = Array.prototype.slice.call(document.querySelectorAll('#repos .project-grid .project-card'));
      function apply() {
        const q = input.value.trim().toLowerCase();
        let visible = 0;
        cards.forEach(function (card) {
          const match = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
          card.classList.toggle('is-hidden', !match);
          if (match) visible++;
        });
        if (count) count.textContent = q ? (visible ? visible + ' of ' + cards.length + ' repos' : 'no repos match — try another search') : '';
      }
      input.addEventListener('input', apply);
    })();

    // --- Command palette (Ctrl/⌘K) ---
    // Top-level so the terminal's `palette` command can open it too.
    var paletteItems = [];
    var paletteMatches = [];
    var paletteSelected = 0;
    var paletteOpen = false;
    function openPalette() {
      const overlay = document.getElementById('palette-overlay');
      const input = document.getElementById('palette-input');
      if (!overlay || !input) return;
      input.value = '';
      overlay.hidden = false;
      overlay.classList.add('open');
      paletteOpen = true;
      renderPalette('');
      input.focus();
    }
    function closePalette() {
      const overlay = document.getElementById('palette-overlay');
      if (!overlay) return;
      overlay.hidden = true;
      overlay.classList.remove('open');
      paletteOpen = false;
    }
    function buildPaletteItems() {
      paletteItems = [];
      var sections = [
        ['About', '#about'], ['Toolbox', '#toolbox'], ['Projects', '#projects'],
        ['Spotlight: Rec Room Revival', '#spotlight'], ['Open Source', '#repos'],
        ['Timeline', '#timeline'], ['Homelab', '#homelab'],
        ['Build Log', '#buildlog'], ['Uses', '#uses'], ['Connect', '#connect']
      ];
      sections.forEach(function (s) {
        paletteItems.push({ label: s[0], kind: 'section', icon: '§', run: function () { var el = document.querySelector(s[1]); if (el) smoothTo(el); } });
      });
      document.querySelectorAll('#projects .project-card .project-title').forEach(function (t) {
        var card = t.closest('.project-card');
        paletteItems.push({ label: t.textContent.trim(), kind: 'project', icon: '▸', run: function () { if (card) smoothTo(card); } });
      });
      document.querySelectorAll('#repos .project-grid .project-card .project-title').forEach(function (t) {
        var card = t.closest('.project-card');
        paletteItems.push({ label: t.textContent.trim(), kind: 'repo', icon: '▸', run: function () { if (card) smoothTo(card); } });
      });
      paletteItems.push({ label: 'Copy email address', kind: 'action', icon: '✉', run: function () { copyContact('email', 'micah@patrick-gentry.net'); } });
      paletteItems.push({ label: 'Copy Discord handle', kind: 'action', icon: '💬', run: function () { copyContact('discord', 'micahgen2'); } });
      paletteItems.push({ label: 'Toggle CRT mode', kind: 'action', icon: '📺', run: function () { var b = document.getElementById('crt-toggle'); if (b) b.click(); } });
      paletteItems.push({ label: 'Cycle accent theme', kind: 'action', icon: '🎨', run: function () {
        var themes = ['default', 'emerald', 'violet', 'amber', 'rose'];
        var names = { default: 'Cyan', emerald: 'Emerald', violet: 'Violet', amber: 'Amber', rose: 'Rose' };
        var current = (document.getElementById('theme-name') || {}).textContent || 'Cyan';
        var idx = themes.findIndex(function (t) { return names[t] === current; });
        applyTheme(themes[(idx + 1) % themes.length]);
      } });
      paletteItems.push({ label: 'Open GitHub profile', kind: 'action', icon: '↗', run: function () { window.open('https://github.com/micahgen2', '_blank', 'noopener'); } });
      paletteItems.push({ label: 'Back to top', kind: 'action', icon: '↑', run: function () { smoothTo(0); } });
    }
    function renderPalette(q) {
      const list = document.getElementById('palette-list');
      if (!list) return;
      const query = (q || '').trim().toLowerCase();
      paletteMatches = paletteItems.filter(function (item) {
        return !query || item.label.toLowerCase().indexOf(query) !== -1 || item.kind.indexOf(query) !== -1;
      });
      paletteSelected = 0;
      if (!paletteMatches.length) {
        list.innerHTML = '<li class="palette-empty">no matches — try another search</li>';
        return;
      }
      list.innerHTML = paletteMatches.map(function (item, i) {
        return '<li class="palette-item' + (i === paletteSelected ? ' selected' : '') + '" role="option" data-i="' + i + '">' +
          '<span class="palette-icon">' + item.icon + '</span>' +
          '<span class="palette-label">' + escapeHtml(item.label) + '</span>' +
          '<span class="palette-kind">' + item.kind + '</span></li>';
      }).join('');
    }
    function selectPalette(i) {
      const list = document.getElementById('palette-list');
      if (!list || !paletteMatches.length) return;
      paletteSelected = (i + paletteMatches.length) % paletteMatches.length;
      list.querySelectorAll('.palette-item').forEach(function (el, idx) {
        el.classList.toggle('selected', idx === paletteSelected);
      });
      const sel = list.querySelector('.palette-item.selected');
      if (sel) sel.scrollIntoView({ block: 'nearest' });
    }
    function runPaletteSelected() {
      const item = paletteMatches[paletteSelected];
      if (!item) return;
      closePalette();
      item.run();
    }
    (function initPalette() {
      buildPaletteItems();
      const overlay = document.getElementById('palette-overlay');
      const input = document.getElementById('palette-input');
      const list = document.getElementById('palette-list');
      const btn = document.getElementById('palette-btn');
      if (!overlay || !input || !list) return;
      if (btn) btn.addEventListener('click', openPalette);
      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (paletteOpen) closePalette(); else openPalette();
        } else if (e.key === 'Escape' && paletteOpen) {
          closePalette();
        }
      });
      overlay.addEventListener('click', function (e) { if (e.target === overlay) closePalette(); });
      input.addEventListener('input', function () { renderPalette(input.value); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); selectPalette(paletteSelected + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); selectPalette(paletteSelected - 1); }
        else if (e.key === 'Enter') { e.preventDefault(); runPaletteSelected(); }
      });
      list.addEventListener('click', function (e) {
        const item = e.target.closest('.palette-item');
        if (!item) return;
        paletteSelected = parseInt(item.getAttribute('data-i'), 10) || 0;
        runPaletteSelected();
      });
      list.addEventListener('mousemove', function (e) {
        const item = e.target.closest('.palette-item');
        if (!item) return;
        selectPalette(parseInt(item.getAttribute('data-i'), 10) || 0);
      });
    })();

    // =========================================================================
    // CONSOLE EASTER EGGS — for people who open DevTools and look around
    // =========================================================================
    (function consoleEasterEggs() {
      var style = 'background:#38bdf8;color:#080b12;font-weight:bold;padding:2px 6px;border-radius:4px;';
      var dim = 'color:#7dd3fc;';
      try {
        console.log('%c hey, you found the console. ', style);
        console.log('%cnicely done — most people never look here.', dim);
        console.log('%c  __  __ _           _       \n |  \\/  (_)         | |      \n | \\  / |_  ___ __ _| |__    \n | |\\/| | |/ __/ _` | \'_ \\   \n | |  | | | (_| (_| | | | |  \n |_|  |_|_|\\___\\__,_|_| |_|  ', 'color:#38bdf8;font-family:monospace;');
        console.log('%cthe cake is a lie. try typing micah.help() in here.', dim);
      } catch (e) { /* console is best-effort */ }

      // Interactive console API: micah.help(), micah.portal(), etc.
      window.micah = {
        help: function () {
          console.log('%cmicah.help()', style);
          console.log('  micah.whoami()  — who is micah');
          console.log('  micah.portal()  — ???');
          console.log('  micah.cake()    — the cake');
          console.log('  micah.sudo()    — try it');
          console.log('  micah.konami()  — hint for the classic code');
          return 'pick one, or just keep poking around.';
        },
        whoami: function () {
          console.log('micah gentry — student, developer & sysadmin. c#, lua, python, arch, docker, zfs, unity.');
          return 'micah@homelab:~$ whoami → micah';
        },
        portal: function () {
          console.log('%cnow you\'re thinking with portals.', 'color:#f59e0b;font-weight:bold;');
          return 'the cake is a lie.';
        },
        cake: function () {
          console.log('%cthe cake is a lie.', 'color:#f43f5e;font-weight:bold;');
          return 'there is no cake. there never was.';
        },
        sudo: function () {
          console.log('micah is not in the sudoers file. this incident will be reported to micah.');
          return 'nice try.';
        },
        konami: function () {
          console.log('up, up, down, down, left, right, left, right, b, a — try it on the page.');
          return '↑ ↑ ↓ ↓ ← → ← → b a';
        }
      };

      // Visitor detection — crawler / VPN / datacenter, printed to the console.
      // How it works: crawlers give themselves away in the user-agent, no network
      // needed. Your IP can't be known from JS alone, so this does one fetch to
      // ipwho.is (free, no key, CORS open) to get your IP + ISP/ASN, then guesses
      // VPN/datacenter from the ISP/ASN name. Best-effort only — a VPN that looks
      // like a normal ISP won't be caught, and a datacenter IP isn't proof of a VPN.
      // Nothing is sent to micah's server, it just logs in YOUR console.
      var BOT_RES = [/googlebot/i, /bingbot/i, /applebot/i, /twitterbot/i, /discordbot/i, /facebookexternalhit/i, /meta-webindexer/i, /slurp/i, /duckduckbot/i, /baiduspider/i, /yandexbot/i, /petalbot/i, /ahrefsbot/i, /semrushbot/i, /dotbot/i, /mj12bot/i, /sogou/i, /exabot/i, /bot\b/i, /crawler/i, /spider/i, /headless/i];
      var VPN_RES = [/vpn/i, /proton/i, /nordvpn/i, /surfshark/i, /expressvpn/i, /mullvad/i, /private internet/i, /datacamp/i, /m247/i, /leaseweb/i, /digitalocean/i, /vultr/i, /linode/i, /hetzner/i, /ovh/i, /amazon/i, /aws/i, /google cloud/i, /azure/i, /cloudflare/i, /warp/i, /tunnel/i, /proxy/i, /hosting/i, /datacenter/i, /data center/i];
      function isBotUA(ua) { return BOT_RES.some(function (re) { return re.test(ua); }); }
      function looksVpn(org, isp) {
        var s = ((org || '') + ' ' + (isp || '')).toLowerCase();
        return VPN_RES.some(function (re) { return re.test(s); });
      }
      function detectVisitor() {
        var ua = navigator.userAgent || '';
        if (isBotUA(ua) || navigator.webdriver) {
          console.log('%c🤖 crawler detected', 'color:#f59e0b;font-weight:bold;font-size:14px;');
          console.log('user-agent: ' + ua);
          console.log('webdriver: ' + !!navigator.webdriver);
          return Promise.resolve({ type: 'crawler', ua: ua });
        }
        var ctrl = new AbortController();
        var timer = setTimeout(function () { ctrl.abort(); }, 5000);
        return fetch('https://ipwho.is/', { signal: ctrl.signal })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            clearTimeout(timer);
            if (!d || !d.success) throw new Error('lookup failed');
            var org = (d.connection && (d.connection.org || d.connection.isp)) || '';
            var isp = (d.connection && d.connection.isp) || '';
            var vpn = looksVpn(org, isp);
            if (vpn) {
              console.log('%c🛡️ likely VPN / datacenter', 'color:#a855f7;font-weight:bold;font-size:14px;');
              console.log('ip: ' + d.ip + ' · isp/org: ' + (isp || org) + ' · asn: ' + (d.connection && d.connection.asn));
              console.log('best-effort guess — datacenter/vpn isp names are a hint, not proof.');
            } else {
              console.log('%c👋 human visitor', 'color:#34d399;font-weight:bold;font-size:14px;');
              console.log('ip: ' + d.ip + ' · isp: ' + (isp || org) + ' · ' + (d.city || '') + ', ' + (d.country || ''));
            }
            return { type: vpn ? 'vpn/datacenter' : 'human', ip: d.ip, org: org, city: d.city, country: d.country };
          })
          .catch(function () {
            clearTimeout(timer);
            console.log('visitor check: could not look up ip (ipwho.is blocked/offline?) — ua says human, no bot strings found.');
            return { type: 'unknown', ua: ua };
          });
      }
      try { detectVisitor(); } catch (e) { /* best-effort */ }
      window.micah.detect = detectVisitor;
      window.micah.visitor = detectVisitor;

      // Konami code: up up down down left right left right b a
      // Toggles CRT mode — the scanlines + glow button up in the header.
      var KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
      var konamiPos = 0;
      document.addEventListener('keydown', function (e) {
        var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === KONAMI[konamiPos]) {
          konamiPos++;
          if (konamiPos === KONAMI.length) {
            konamiPos = 0;
            var btn = document.getElementById('crt-toggle');
            if (btn) btn.click();
            console.log('%c↑ ↑ ↓ ↓ ← → ← → b a — konami! crt mode toggled.', 'color:#a855f7;font-weight:bold;');
          }
        } else {
          konamiPos = (key === KONAMI[0]) ? 1 : 0;
        }
      });
    })();

    // =========================================================================
    // CURSOR CAT — optional, OFF by default. Turn it on with the
    // "cat: off/on" button in the top bar (desktop mode) or the floating
    // button (classic mode). Choice is saved in localStorage, the cat
    // never leaves your browser and never blocks clicks.
    (function cursorCat() {
      var KEY = 'micah_cat';
      var cat = document.getElementById('cursor-cat');
      var toggles = document.querySelectorAll('.cat-toggle');
      if (!cat) return;
      var enabled = false;
      try { enabled = localStorage.getItem(KEY) === '1'; } catch (e) {}
      var tx = window.innerWidth - 80, ty = window.innerHeight - 80; // target (cursor)
      var x = tx, y = ty; // cat position
      var lastMove = 0, raf = null, facing = 1;
      function syncToggles() {
        toggles.forEach(function (b) {
          b.textContent = enabled ? '🐱 cat: on' : '🐱 cat: off';
          b.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        });
      }
      function frame(now) {
        if (!enabled) return;
        var dx = tx - x, dy = ty - y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 2) {
          x += dx * 0.12; y += dy * 0.12;
          if (Math.abs(dx) > 4) facing = dx > 0 ? 1 : -1;
          lastMove = now;
        }
        // sleep if the cursor has not moved for 5s (curled-up cat, not an emoji)
        cat.classList.toggle('sleeping', now - lastMove > 5000);
        cat.style.transform = 'translate(' + x + 'px, ' + y + 'px) scaleX(' + facing + ')';
        raf = requestAnimationFrame(frame);
      }
      var bootTimer = null;
      function startCat() {
        cat.hidden = false;
        cat.style.willChange = 'transform';
        tx = window.innerWidth / 2; ty = window.innerHeight - 100;
        x = tx; y = ty; lastMove = performance.now();
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
      function setEnabled(on) {
        if (touchOnly) on = false; // no cursor on a phone/tablet, nothing to follow
        enabled = !!on;
        try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) {}
        syncToggles();
        if (bootTimer) { clearInterval(bootTimer); bootTimer = null; }
        if (enabled) {
          // do not show the cat until the boot screen is gone — the boot
          // screen is removed from the DOM when it finishes, so polling
          // for it is robust no matter where the cat sits in the HTML.
          if (document.getElementById('boot-screen')) {
            bootTimer = setInterval(function () {
              if (!document.getElementById('boot-screen')) {
                clearInterval(bootTimer); bootTimer = null;
                if (enabled) startCat();
              }
            }, 100);
          } else {
            startCat();
          }
        } else {
          cat.hidden = true;
          cat.style.willChange = '';
          if (raf) cancelAnimationFrame(raf);
          raf = null;
        }
      }
      // mouse only: on touch screens there is no cursor to follow, and
      // following a finger would make the cat chase every scroll/drag.
      var touchOnly = false;
      try { touchOnly = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches; } catch (e) {}
      document.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        tx = e.clientX - 16; ty = e.clientY - 16;
      });
      toggles.forEach(function (b) {
        b.addEventListener('click', function () { setEnabled(!enabled); });
      });
      syncToggles();
      if (enabled) setEnabled(true);
      window.micah = window.micah || {};
      window.micah.cat = setEnabled;
    })();

    // DESKTOP OS MODE — Linux (default) / macOS / Classic switcher
    // =========================================================================
    (function desktopOS() {
      var desktop = document.getElementById('desktop');
      var windowsEl = document.getElementById('windows');
      var dockEl = document.getElementById('dock');
      var iconsEl = document.getElementById('desktop-icons');
      if (!desktop || !windowsEl || !dockEl) return;

      var APPS = {
        terminal: { title: 'Terminal — micah@homelab', icon: '⌘', label: 'Terminal', sel: '.terminal-card' },
        browser: { title: 'Browser', icon: '🌐', label: 'Browser', builtin: 'browser' },
        sandbox: { title: 'Sandbox — real Linux in your browser', icon: '🧪', label: 'Sandbox', builtin: 'sandbox' },
        notepad: { title: 'Notepad — notes.txt', icon: '📝', label: 'Notepad', builtin: 'notepad' },
        projects: { title: 'Projects', icon: '📁', label: 'Projects', sel: '#projects' },
        repos: { title: 'Repos — open-source/', icon: '📦', label: 'Repos', sel: '#repos' },
        homelab: { title: 'Homelab', icon: '🖥️', label: 'Homelab', sel: '#homelab' },
        selfhosted: { title: 'Self-Hosted Services', icon: '🛰️', label: 'Self-Hosted', sel: '#selfhosted' },
        about: { title: 'About — overview.md', icon: '📄', label: 'About', sel: '#about' },
        spotlight: { title: 'Rec Room Spotlight', icon: '⭐', label: 'Rec Room', sel: '#spotlight' },
        timeline: { title: 'Timeline — history.log', icon: '🕐', label: 'Timeline', sel: '#timeline' },
        music: { title: 'My Favorite Songs', icon: '🎵', label: 'Music', sel: '#music' },
        files: { title: 'Files', icon: '🗂️', label: 'Files', builtin: 'files' }
      };
      var DOCK_ORDER = ['terminal', 'browser', 'sandbox', 'notepad', 'projects', 'repos', 'homelab', 'selfhosted', 'about', 'files'];
      var ICON_ORDER = ['terminal', 'browser', 'sandbox', 'notepad', 'projects', 'repos', 'homelab', 'selfhosted', 'spotlight', 'timeline', 'music', 'files'];
      var windows = {};
      var zTop = 10;
      var moved = {}; // appId -> {el, placeholder}

      function buildBrowserBody() {
        var wrap = document.createElement('div');
        wrap.innerHTML =
          '<div class="browser-toolbar">' +
            '<button data-bnav="back" title="Back">←</button>' +
            '<button data-bnav="forward" title="Forward">→</button>' +
            '<button data-bnav="reload" title="Reload">↻</button>' +
            '<input class="browser-addr" value="https://en.wikipedia.org/wiki/Portal_(video_game)" aria-label="Address" />' +
            '<button data-bnav="go">Go</button>' +
          '</div>' +
          '<div class="browser-bookmarks">' +
            '<button data-url="https://example.com">example.com</button>' +
            '<button data-url="https://en.wikipedia.org/wiki/Linux">wikipedia: linux</button>' +
            '<button data-url="https://en.wikipedia.org/wiki/Portal_(video_game)">wikipedia: portal</button>' +
            '<button data-url="https://micahgen2.github.io/">micahgen2.github.io</button>' +
            '<button data-url="https://micahgen2.pages.dev/">pages.dev mirror</button>' +
            '<button data-url="https://micahgen2githubio.vercel.app/">vercel mirror</button>' +
          '</div>' +
          '<div class="browser-note">heads up: github, twitter, google and a lot of other sites block being put in an iframe, so they will stay blank here. the bookmarks above are ones that allow it.</div>' +
          '<iframe class="browser-frame" title="Browser" src="https://en.wikipedia.org/wiki/Portal_(video_game)"></iframe>';
        var frame = wrap.querySelector('.browser-frame');
        var addr = wrap.querySelector('.browser-addr');
        var hist = ['https://en.wikipedia.org/wiki/Portal_(video_game)'];
        var idx = 0;
        function go(url) {
          if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
          frame.src = url; addr.value = url;
          hist = hist.slice(0, idx + 1); hist.push(url); idx = hist.length - 1;
        }
        wrap.addEventListener('click', function (e) {
          var bm = e.target.closest('[data-url]');
          if (bm) { go(bm.getAttribute('data-url')); return; }
          var nav = e.target.closest('[data-bnav]');
          if (!nav) return;
          var a = nav.getAttribute('data-bnav');
          if (a === 'go') go(addr.value.trim());
          else if (a === 'reload') frame.src = frame.src;
          else if (a === 'back' && idx > 0) { idx--; frame.src = hist[idx]; addr.value = hist[idx]; }
          else if (a === 'forward' && idx < hist.length - 1) { idx++; frame.src = hist[idx]; addr.value = hist[idx]; }
        });
        addr.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(addr.value.trim()); });
        return wrap;
      }

      function buildSandboxBody() {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;height:100%;';
        wrap.innerHTML =
          '<div class="browser-note" style="margin-bottom:0.5rem;">real linux, in your browser, no server. unkernel boots a real linux 7.x kernel compiled to webassembly — alpine, ~10mb, boots in under a second. this is a sandbox: <b>?data=0</b> means a fresh system every time, nothing you do here is saved. needs a modern browser (chrome/edge 137+, firefox 153+, safari 27+). if it stays blank, open it full-screen at unkernel.dev instead.</div>' +
          '<div style="margin-bottom:0.5rem;"><a href="https://unkernel.dev/" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;font-family:var(--font-mono);font-size:0.8rem;">open unkernel.dev in a new tab ↗</a></div>' +
          '<iframe class="browser-frame" style="flex:1;height:auto;min-height:320px;" title="Unkernel Linux sandbox" src="https://unkernel.dev/?distro=alpine&data=0"></iframe>';
        return wrap;
      }

      function buildNotepadBody() {
        var KEY = 'micah_notepad';
        var wrap = document.createElement('div');
        wrap.className = 'notepad-wrap';
        wrap.innerHTML =
          '<div class="notepad-toolbar">' +
            '<span class="notepad-status">local only — saved in this browser</span>' +
            '<span class="notepad-count"></span>' +
            '<button class="notepad-btn" data-act="download" title="Download as notes.txt">↓ .txt</button>' +
            '<button class="notepad-btn" data-act="clear" title="Clear everything">clear</button>' +
          '</div>' +
          '<textarea class="notepad-area" placeholder="type here… it saves itself." aria-label="Notepad"></textarea>';
        var area = wrap.querySelector('.notepad-area');
        var status = wrap.querySelector('.notepad-status');
        var count = wrap.querySelector('.notepad-count');
        function updateCount() {
          var text = area.value;
          var words = text.trim() ? text.trim().split(/\s+/).length : 0;
          count.textContent = words + ' words · ' + text.length + ' chars';
        }
        function save() {
          try { localStorage.setItem(KEY, area.value); } catch (e) { /* private mode / full */ }
          status.textContent = 'saved ' + new Date().toLocaleTimeString() + ' · local only';
          updateCount();
        }
        var timer = null;
        area.addEventListener('input', function () {
          status.textContent = 'saving…';
          updateCount();
          clearTimeout(timer);
          timer = setTimeout(save, 300);
        });
        area.addEventListener('blur', save);
        wrap.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-act]');
          if (!btn) return;
          if (btn.getAttribute('data-act') === 'clear') {
            if (!confirm('clear all notepad text?')) return;
            area.value = '';
            try { localStorage.removeItem(KEY); } catch (e) {}
            status.textContent = 'cleared · local only';
            updateCount();
          } else if (btn.getAttribute('data-act') === 'download') {
            var blob = new Blob([area.value], { type: 'text/plain' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'notes.txt';
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
          }
        });
        try { area.value = localStorage.getItem(KEY) || ''; } catch (e) { area.value = ''; }
        updateCount();
        if (area.value) status.textContent = 'loaded from this browser · local only';
        return wrap;
      }

      function buildFilesBody() {
        var wrap = document.createElement('div');
        wrap.className = 'files-list';
        Object.keys(APPS).forEach(function (id) {
          if (id === 'files') return;
          var b = document.createElement('button');
          b.textContent = APPS[id].icon + '  ' + APPS[id].title;
          b.addEventListener('click', function () { openApp(id); });
          wrap.appendChild(b);
        });
        var note = document.createElement('p');
        note.style.cssText = 'color: var(--text-dim); font-family: var(--font-mono); font-size: 0.75rem;';
        note.textContent = 'everything here is the same site, just in windows. switch to Classic up top to get the scrolling site back.';
        wrap.appendChild(note);
        return wrap;
      }

      function createWindow(id) {
        var app = APPS[id];
        var win = document.createElement('section');
        win.className = 'os-window';
        win.setAttribute('data-app', id);
        var i = Object.keys(windows).length;
        win.style.left = (40 + i * 36) + 'px';
        win.style.top = (24 + i * 28) + 'px';
        if (id === 'terminal') { win.style.height = 'min(620px, 80vh)'; }
        if (id === 'notepad') { win.style.height = 'min(520px, 80vh)'; }
        win.innerHTML =
          '<div class="os-win-titlebar"><span class="os-win-btns">' +
            '<button class="os-win-btn close" title="Close">×</button>' +
            '<button class="os-win-btn min" title="Minimize">–</button>' +
            '<button class="os-win-btn max" title="Maximize">□</button>' +
          '</span><span class="os-win-title">' + app.icon + ' ' + app.title + '</span></div>' +
          '<div class="os-win-body"></div>';
        var body = win.querySelector('.os-win-body');
        if (app.builtin === 'browser') body.appendChild(buildBrowserBody());
        else if (app.builtin === 'sandbox') body.appendChild(buildSandboxBody());
        else if (app.builtin === 'notepad') body.appendChild(buildNotepadBody());
        else if (app.builtin === 'files') body.appendChild(buildFilesBody());
        else if (app.sel) {
          var el = document.querySelector(app.sel);
          if (el) {
            var ph = document.createElement('div');
            ph.setAttribute('data-placeholder-for', id);
            el.parentNode.insertBefore(ph, el);
            moved[id] = { el: el, placeholder: ph };
            body.appendChild(el);
          } else {
            body.textContent = 'could not find that section on the page.';
          }
        }
        win.querySelector('.close').addEventListener('click', function () { win.style.display = 'none'; syncDock(); });
        win.querySelector('.min').addEventListener('click', function () { win.style.display = 'none'; syncDock(); });
        win.querySelector('.max').addEventListener('click', function () { win.classList.toggle('maximized'); });
        win.addEventListener('mousedown', function () { win.style.zIndex = ++zTop; });
        // drag by titlebar
        var bar = win.querySelector('.os-win-titlebar');
        bar.addEventListener('mousedown', function (e) {
          if (e.target.closest('.os-win-btn')) return;
          if (win.classList.contains('maximized')) return;
          var sx = e.clientX - win.offsetLeft, sy = e.clientY - win.offsetTop;
          function mv(ev) { win.style.left = Math.max(-40, ev.clientX - sx) + 'px'; win.style.top = Math.max(0, ev.clientY - sy) + 'px'; }
          function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); }
          document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
        });
        windowsEl.appendChild(win);
        windows[id] = win;
        return win;
      }

      function openApp(id) {
        if (!APPS[id]) return;
        var win = windows[id] || createWindow(id);
        win.style.display = 'flex';
        win.style.zIndex = ++zTop;
        syncDock();
      }
      function syncDock() {
        dockEl.querySelectorAll('.dock-btn').forEach(function (b) {
          var w = windows[b.getAttribute('data-open')];
          b.classList.toggle('open', !!(w && w.style.display !== 'none'));
        });
      }

      // dock + desktop icons
      DOCK_ORDER.forEach(function (id) {
        var b = document.createElement('button');
        b.className = 'dock-btn'; b.setAttribute('data-open', id);
        b.innerHTML = '<span>' + APPS[id].icon + '</span><span class="dock-label">' + APPS[id].label + '</span>';
        b.addEventListener('click', function () {
          var w = windows[id];
          if (w && w.style.display !== 'none') { w.style.display = 'none'; syncDock(); }
          else openApp(id);
        });
        dockEl.appendChild(b);
      });
      ICON_ORDER.forEach(function (id) {
        var b = document.createElement('button');
        b.className = 'desktop-icon'; b.setAttribute('data-open', id);
        b.innerHTML = '<span class="d-icon">' + APPS[id].icon + '</span><span>' + APPS[id].label + '</span>';
        b.addEventListener('dblclick', function () { openApp(id); });
        b.addEventListener('click', function () { openApp(id); });
        iconsEl.appendChild(b);
      });
      document.querySelectorAll('[data-open-app]').forEach(function (el) {
        el.addEventListener('click', function () { openApp(el.getAttribute('data-open-app')); });
      });

      function restoreAll() {
        Object.keys(moved).forEach(function (id) {
          var m = moved[id];
          if (m.placeholder.parentNode) m.placeholder.parentNode.insertBefore(m.el, m.placeholder);
          if (m.placeholder.parentNode) m.placeholder.parentNode.removeChild(m.placeholder);
        });
        moved = {};
        Object.keys(windows).forEach(function (id) { windows[id].remove(); });
        windows = {}; zTop = 10; syncDock();
      }

      function setMode(mode) {
        if (['linux', 'mac', 'classic'].indexOf(mode) === -1) mode = 'linux';
        try { localStorage.setItem('micah_desktop_mode', mode); } catch (e) {}
        document.body.classList.remove('mode-linux', 'mode-mac', 'mode-classic');
        document.body.classList.add('mode-' + mode);
        document.getElementById('os-logo').textContent = mode === 'mac' ? ' MicahOS' : '🐧 MicahOS';
        document.querySelectorAll('.mode-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === mode); });
        var classicBtn = document.getElementById('classic-desktop-btn');
        if (classicBtn) classicBtn.hidden = mode !== 'classic';
        if (mode === 'classic') {
          desktop.hidden = true; restoreAll();
        } else {
          desktop.hidden = false;
          // on a phone the two default windows would cover the whole screen,
          // so leave the desktop empty and let the user tap the dock instead.
          if (window.innerWidth > 640 && !windows.terminal) { openApp('terminal'); openApp('browser'); }
        }
      }
      document.querySelectorAll('.mode-btn').forEach(function (b) {
        b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
      });
      var classicBtn = document.getElementById('classic-desktop-btn');
      if (classicBtn) classicBtn.addEventListener('click', function () { setMode('linux'); });

      // clock
      function tick() {
        var d = new Date();
        var c = document.getElementById('os-clock'), dt = document.getElementById('os-date');
        if (c) c.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        if (dt) dt.textContent = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      }
      tick(); setInterval(tick, 15000);

      var saved = null;
      try { saved = localStorage.getItem('micah_desktop_mode'); } catch (e) {}
      if (!saved && window.innerWidth <= 640) saved = 'classic';
      setMode(saved || 'linux');
      window.micah = window.micah || {};
      window.micah.desktop = setMode;
    })();
