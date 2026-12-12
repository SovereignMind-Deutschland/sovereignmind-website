(function () {
  'use strict';

  // Zentrale Konfiguration: Befehle hier, Version/Release in assets/downloads.json (von Hand pflegen).
  // Die Skripte liegen im Wurzelordner der Seite (install.sh, install.ps1; Kopie aus dem Hauptprojekt, sync-website-install.sh).
  var SM = window.SM || { en: false, root: '', t: function (de) { return de; } };
  var DOWNLOADS_JSON = SM.root + 'assets/downloads.json';
  var SITE = 'https://sovereignmind-deutschland.github.io/sovereignmind-website/';
  var PS1 = SITE + 'install.ps1';
  var SH = SITE + 'install.sh';
  var REL = 'https://github.com/sovereignmind-deutschland/sovereignmind-installer/releases/download';
  var COMMANDS = {
    windows: 'irm ' + PS1 + ' | iex',
    linux: 'curl -fsSL ' + SH + ' | sh',
    // macOS: kein Einzeiler (Skript-Installer ohne Signatur, kein Developer-Konto): Archiv laden, prüfen, entpacken, installieren.
    macos: [
      'curl -fLO ' + REL + '/v<Version>/sovereignmind-<Version>-macos-arm64.tar.gz',
      'curl -fLO ' + REL + '/v<Version>/SHA256SUMS.txt',
      'grep macos-arm64 SHA256SUMS.txt | shasum -a 256 -c',
      'tar xzf sovereignmind-<Version>-macos-arm64.tar.gz',
      'cd sovereignmind-<Version>-macos-arm64 && bash install.sh'
    ].join('\n')
  };
  // Öffentlicher minisign-Schlüssel für SHA256SUMS.txt.minisig, derselbe wie in install.sh und install.ps1 (Zeile 2 von minisign.pub).
  // Leer, solange der Schlüssel noch nicht erzeugt ist: dann bleibt [data-minisign] ausgeblendet und [data-minisign-missing] sichtbar.
  var MINISIGN_PUBKEY = '';

  // Weitere Befehle ohne eigenen Reiter; sie zählen nicht für die Reiterauswahl (COMMANDS).
  var EXTRA_COMMANDS = {
    'windows-lesen': 'irm ' + PS1,
    'windows-manuell': [
      'Get-FileHash .\\SovereignMind-Setup-Minimal-<Version>.zip.001 -Algorithm SHA256',
      'powershell -ExecutionPolicy Bypass -File .\\install.ps1 -SourceDir .'
    ].join('\n'),
    'windows-eigenes-frontend': [
      '$env:SM_SETUP_ARGS = "/FRONTEND=off /CORS=https://app.example"',
      'irm ' + PS1 + ' | iex'
    ].join('\n'),
    'linux-lesen': 'curl -fsSL ' + SH,
    'linux-eigenes-frontend': 'curl -fsSL ' + SH + ' | SM_BUNDLE_ARGS="--no-frontend --cors https://app.example" sh',
    'linux-manuell-minimal': [
      'cat sovereignmind-installer-minimal_<Version>_amd64.run.part* > sovereignmind-installer-minimal_<Version>_amd64.run',
      'sha256sum -c --ignore-missing SHA256SUMS.txt',
      'sudo bash sovereignmind-installer-minimal_<Version>_amd64.run'
    ].join('\n'),
    'macos-lesen': 'sudo bash uninstall.sh',
    'signatur-linux': 'minisign -Vm SHA256SUMS.txt -P <Schlüssel>',
    'signatur-windows': 'minisign.exe -Vm SHA256SUMS.txt -P <Schlüssel>',
    'linux-manuell-voll': [
      'cat sovereignmind-installer-full_<Version>_amd64.run.part* > sovereignmind-installer-full_<Version>_amd64.run',
      'sudo bash sovereignmind-installer-full_<Version>_amd64.run'
    ].join('\n')
  };

  // Befehle rendern (<Version> wird ersetzt, sobald downloads.json eine Version nennt)
  function renderCommands(version) {
    [COMMANDS, EXTRA_COMMANDS].forEach(function (commands) {
      Object.keys(commands).forEach(function (key) {
        var code = document.querySelector('[data-cmd="' + key + '"]');
        if (!code) return;
        var text = version ? commands[key].split('<Version>').join(version) : commands[key];
        code.textContent = MINISIGN_PUBKEY ? text.split('<Schlüssel>').join(MINISIGN_PUBKEY) : text;
      });
    });
  }
  renderCommands('');
  if (/^RW[A-Za-z0-9+/]{54}$/.test(MINISIGN_PUBKEY)) {
    document.querySelectorAll('[data-minisign-key]').forEach(function (el) { el.textContent = MINISIGN_PUBKEY; });
    document.querySelectorAll('[data-minisign]').forEach(function (el) { el.hidden = false; });
    document.querySelectorAll('[data-minisign-missing]').forEach(function (el) { el.hidden = true; });
  }

  // Version und Release-Seite aus downloads.json. Die Einzeiler brauchen die Datei nicht. Fehlt ein Link,
  // bleibt er ausgeblendet (kein toter Link).
  //   data-release-url  Link auf die Release-Seite auf GitHub (releaseUrl)
  function isHttpUrl(u) { return typeof u === 'string' && /^https:\/\//i.test(u); }
  function setLinks(selector, url) {
    document.querySelectorAll(selector).forEach(function (a) {
      if (isHttpUrl(url)) {
        a.href = url;
        a.target = '_blank';
        a.hidden = false;
      }
    });
  }
  // SHA-256 je Datei aus downloads.json (nur als Text eingesetzt). Ohne Einträge bleibt der Verweis auf SHA256SUMS.txt.
  function renderChecksums(sums) {
    var body = document.querySelector('[data-sha256-rows]');
    var box = document.querySelector('[data-sha256-box]');
    if (!body || !box || !sums || typeof sums !== 'object') return;
    var names = Object.keys(sums).filter(function (n) { return /^[0-9a-f]{64}$/i.test(String(sums[n])); }).sort(function (x, y) { return x.localeCompare(y); });
    if (!names.length) return;
    names.forEach(function (name) {
      var row = document.createElement('tr');
      var file = document.createElement('td');
      var sum = document.createElement('td');
      var code = document.createElement('code');
      file.textContent = name;
      code.textContent = String(sums[name]).toLowerCase();
      sum.appendChild(code);
      row.appendChild(file);
      row.appendChild(sum);
      body.appendChild(row);
    });
    box.hidden = false;
    document.querySelectorAll('[data-sha256-missing]').forEach(function (el) { el.hidden = true; });
  }
  var hasDownloadUi = document.querySelector('[data-release-url], [data-version]');
  if (hasDownloadUi && window.fetch) {
    fetch(DOWNLOADS_JSON, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
      .then(function (d) {
        d = d || {};
        var version = typeof d.version === 'string' ? d.version.trim() : '';
        if (version) {
          renderCommands(version);
          document.querySelectorAll('[data-version]').forEach(function (el) {
            el.textContent = SM.t('Aktuelle Version: ', 'Current version: ') + version;
            el.hidden = false;
          });
        }
        renderChecksums(d.sha256);
        setLinks('[data-release-url]', d.releaseUrl);
      })
      .catch(function () { /* ohne downloads.json bleiben die Einzeiler nutzbar */ });
  }

  // Tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][data-os]'));
  function select(os, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.os === os;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
      if (on && focus) t.focus();
    });
  }
  if (tabs.length) {
    var fromHash = location.hash.replace('#', '');
    var detected = /Win/i.test(navigator.userAgent) ? 'windows' : (/Macintosh/i.test(navigator.userAgent) ? 'macos' : 'linux');
    select(fromHash in COMMANDS ? fromHash : detected, false);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        select(t.dataset.os, false);
        history.replaceState(null, '', '#' + t.dataset.os);
      });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n.dataset.os, true); }
      });
    });
    window.addEventListener('hashchange', function () {
      var h = location.hash.replace('#', '');
      if (h in COMMANDS) select(h, false);
    });
  }

  // Kopieren-Button mit Fallback auf Textauswahl
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = document.querySelector('[data-cmd="' + btn.dataset.copy + '"]');
      if (!code) return;
      function done(ok) {
        var old = btn.textContent;
        btn.textContent = ok ? SM.t('Kopiert', 'Copied') : SM.t('Markiert – Strg+C', 'Selected – Ctrl+C');
        setTimeout(function () { btn.textContent = old; }, 1800);
      }
      function fallback() {
        var r = document.createRange();
        r.selectNodeContents(code);
        var s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        done(false);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.textContent).then(function () { done(true); }, fallback);
      } else {
        fallback();
      }
    });
  });

  // Demo-Folgen: ein Player, darunter die Folgen je Staffel. Ohne JS sind beide Listen sichtbar und jeder Link öffnet die MP4-Datei.
  var folgen = document.querySelector('[data-folgen]');
  if (folgen) setupFolgen(folgen);

  function setupFolgen(box) {
    var all = function (sel) { return Array.prototype.slice.call(box.querySelectorAll(sel)); };
    var video = box.querySelector('video');
    var links = all('a[data-folge]');
    var seasonTabs = all('[data-staffeln] [role="tab"]');
    var arrows = all('[data-schritt]');
    var next = box.querySelector('[data-weiter]');
    var current = 0;

    function showSeason(id) {
      seasonTabs.forEach(function (t) {
        var on = t.getAttribute('aria-controls') === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }

    function setSubtitles(url) {
      var old = video.querySelector('track');
      var mode = old.track && old.track.mode;
      var track = old.cloneNode(false);
      track.setAttribute('src', url);
      video.replaceChild(track, old);
      // Die Wahl „Untertitel an/aus“ der Person bleibt über den Folgenwechsel erhalten.
      if (track.track && mode && mode !== 'disabled') track.track.mode = mode;
    }

    // Leiste so verschieben, dass die Folge sichtbar ist, ohne die Seite selbst zu scrollen.
    function reveal(link) {
      var strip = link.closest('.leiste');
      var item = link.parentNode;
      var left = item.offsetLeft - strip.offsetLeft;
      if (left < strip.scrollLeft) strip.scrollLeft = left;
      else if (left + item.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = left + item.offsetWidth - strip.clientWidth;
    }

    function choose(i, play) {
      var link = links[i];
      var url = link.getAttribute('href');
      var base = url.replace(/\.mp4$/, '');
      if (i !== current) {
        video.pause();
        video.poster = base + '.webp';
        video.src = url;
        setSubtitles(base + '.de.vtt');
        current = i;
      }
      links.forEach(function (l, n) {
        if (n === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
      var duration = link.querySelector('.folge-dauer');
      box.querySelector('[data-info-nr]').textContent = String(i + 1);
      box.querySelector('[data-info-name]').textContent = link.querySelector('.folge-name').textContent;
      var shown = box.querySelector('[data-info-dauer]');
      shown.textContent = duration.textContent;
      shown.setAttribute('data-dauer', duration.getAttribute('data-dauer'));
      box.querySelector('[data-info-nutzen]').textContent = link.querySelector('.folge-nutzen').textContent;
      next.hidden = true;
      arrows[0].disabled = i === 0;
      arrows[1].disabled = i === links.length - 1;
      showSeason(link.closest('.staffel').id);
      reveal(link);
      if (play) {
        var started = video.play();
        // Verweigert der Browser den Start, bleibt der Player mit dem Titelbild stehen.
        if (started && started.catch) started.catch(function () {});
      }
    }

    function remember(i) { history.replaceState(null, '', '#folge-' + links[i].dataset.folge.slice(0, 2)); }

    function fromHash() {
      var m = /^#folge-(\d\d)$/.exec(location.hash);
      if (!m) return false;
      var i = links.findIndex(function (l) { return l.dataset.folge.indexOf(m[1] + '-') === 0; });
      if (i < 0) return false;
      choose(i, false);
      var section = box.closest('section');
      section.scrollIntoView();
      // Beim ersten Laden wächst der Inhalt darüber noch (Beispiel-Chat, Bilder): nach dem Laden erneut anspringen.
      if (document.readyState !== 'complete') window.addEventListener('load', function () { section.scrollIntoView(); }, { once: true });
      return true;
    }

    box.classList.add('js');
    box.querySelector('[data-staffeln]').hidden = false;
    arrows.forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () {
        var i = current + Number(b.dataset.schritt);
        if (links[i]) { choose(i, false); remember(i); }
      });
    });
    all('.staffel').forEach(function (s) {
      s.setAttribute('role', 'tabpanel');
      s.setAttribute('aria-labelledby', 'tab-' + s.id);
    });

    seasonTabs.forEach(function (t, i) {
      t.addEventListener('click', function () { showSeason(t.getAttribute('aria-controls')); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var other = seasonTabs[(i + 1) % seasonTabs.length];
        showSeason(other.getAttribute('aria-controls'));
        other.focus();
      });
    });

    links.forEach(function (link, i) {
      link.addEventListener('click', function (e) {
        // Strg-, Umschalt- und Mittelklick öffnen die Datei wie gewohnt.
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        choose(i, true);
        remember(i);
      });
      link.addEventListener('keydown', function (e) {
        var n = i + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0);
        if (n === i || !links[n]) return;
        e.preventDefault();
        choose(n, false);
        remember(n);
        links[n].focus({ preventScroll: true });
      });
    });

    // Kein Weiterdrehen: Am Ende erscheint nur der Knopf zur nächsten Folge.
    video.addEventListener('ended', function () { next.hidden = current >= links.length - 1; });
    video.addEventListener('play', function () { next.hidden = true; });
    next.addEventListener('click', function () {
      choose(current + 1, true);
      remember(current);
      video.focus();
    });

    choose(0, false);
    if (!fromHash()) showSeason('staffel-chat');
    window.addEventListener('hashchange', fromHash);
  }

  // Screenshot-Galerie mit Lightbox (ohne JS bleibt die statische Auswahl mit Links auf die Originale)
  var gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    var BASE = SM.root + 'assets/screenshots/';
    var SHOTS = [
      ['chat', SM.t('Chat mit Quellenbelegen', 'Chat with source citations')],
      ['chat-assistenten', SM.t('Assistenten im Chat wählen', 'Choosing assistants in the chat')],
      ['einstellungen', SM.t('Einstellungen', 'Settings')],
      ['login', SM.t('Anmeldung', 'Sign-in')],
      ['chat-mobil', SM.t('Chat auf dem Smartphone', 'Chat on a smartphone')],
      ['admin-nutzung', SM.t('Admin: Nutzung', 'Admin: usage')],
      ['admin-profil', SM.t('Admin: Profil', 'Admin: profile')],
      ['admin-nutzer', SM.t('Admin: Nutzer', 'Admin: users')],
      ['admin-dokumente', SM.t('Admin: Dokumente', 'Admin: documents')],
      ['admin-unternehmen', SM.t('Admin: Unternehmen', 'Admin: company')],
      ['admin-ki-einstellungen', SM.t('Admin: KI-Einstellungen', 'Admin: AI settings')],
      ['admin-connectors', SM.t('Admin: Schnittstellen', 'Admin: connectors')],
      ['admin-connector-vorlagen', SM.t('Admin: Schnittstellen-Vorlagen', 'Admin: connector templates')],
      ['admin-dashboard', SM.t('Admin: Dashboard', 'Admin: dashboard')],
      ['admin-support', SM.t('Admin: Support', 'Admin: support')]
    ];
    var BRANDED = ['chat', 'einstellungen', 'admin-nutzung', 'admin-profil'];
    var state = {
      variant: 'standard',
      theme: document.documentElement.getAttribute('data-theme') ||
        (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    };
    var controls = document.querySelector('[data-gallery-controls]');
    var box = document.querySelector('[data-lightbox]');
    var lbImg = document.querySelector('[data-lb-img]');
    var lbCap = document.querySelector('[data-lb-cap]');
    var current = [];
    var index = 0;

    var src = function (id) { return BASE + state.variant + '/' + state.theme + '/' + id + '.webp'; };

    function syncControls() {
      if (!controls) return;
      controls.querySelectorAll('button').forEach(function (x) {
        var on = x.dataset.variant === state.variant || x.dataset.theme === state.theme;
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function show() {
      var s = current[index];
      lbImg.src = src(s[0]);
      lbImg.alt = s[1];
      lbCap.textContent = s[1] + ' (' + (index + 1) + ' / ' + current.length + ')';
    }
    function openBox(i) {
      index = i;
      show();
      if (box.showModal) { if (!box.open) box.showModal(); } else { box.setAttribute('open', ''); }
    }
    function closeBox() {
      if (box.close) box.close(); else box.removeAttribute('open');
    }
    function step(d) { index = (index + d + current.length) % current.length; show(); }

    function render() {
      current = SHOTS.filter(function (s) { return state.variant === 'standard' || BRANDED.indexOf(s[0]) !== -1; });
      if (gallery.dataset.limit) current = current.filter(function (s) { return ['chat', 'admin-nutzung', 'admin-dashboard'].indexOf(s[0]) !== -1; });
      gallery.textContent = '';
      current.forEach(function (s, i) {
        var fig = document.createElement('figure');
        fig.className = 'shot' + (s[0] === 'chat-mobil' ? ' portrait' : '');
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', s[1] + SM.t(' vergrößern', ': enlarge'));
        var img = document.createElement('img');
        img.src = src(s[0]);
        img.alt = s[1];
        img.loading = 'lazy';
        b.appendChild(img);
        b.addEventListener('click', function () { openBox(i); });
        var cap = document.createElement('figcaption');
        cap.textContent = s[1];
        fig.appendChild(b);
        fig.appendChild(cap);
        gallery.appendChild(fig);
      });
    }

    if (controls) {
      controls.hidden = false;
      controls.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.variant) state.variant = b.dataset.variant;
        if (b.dataset.theme) state.theme = b.dataset.theme;
        syncControls();
        render();
      });
    }
    box.addEventListener('click', function (e) {
      var a = e.target.dataset && e.target.dataset.lb;
      if (a === 'prev') step(-1);
      else if (a === 'next') step(1);
      else if (a === 'close' || e.target === box) closeBox();
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    syncControls();
    render();
  }
  // Animationen: Einblenden beim Scrollen, Zähler, Aktionsbalken und Pipeline "So funktioniert es".
  // Ohne JS, ohne IntersectionObserver oder bei "Bewegung reduzieren" wird nichts versteckt (Startzustand setzt nur dieses Skript).
  var calmMotion = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (calmMotion && 'IntersectionObserver' in window) {
    var hidden = [];
    var release = function (el) {
      el.classList.add('in');
      if (io) io.unobserve(el);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) release(e.target); });
    }, { rootMargin: '0px 0px -6% 0px' });
    var targetEl = null;
    try { targetEl = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (e) { /* ungültiger Anker */ }
    var vh = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll('section.calm .wrap > h2, section.calm .wrap > .lead, section.calm .wrap > .more, .reasons li, .features li, .video, .dev').forEach(function (el) {
      var r = el.getBoundingClientRect();
      // Schon im Bild beim Laden oder im Zielabschnitt einer Sprungmarke: nicht verstecken (kein Aufblitzen)
      if ((r.top < vh && r.bottom > 0) || (targetEl && (targetEl === el || targetEl.contains(el)))) return;
      var sibling = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = (sibling % 3) * 80 + 'ms';
      el.classList.add('reveal');
      el.addEventListener('transitionend', function done(ev) {
        if (ev.propertyName !== 'transform' || !el.classList.contains('in')) return;
        // Nach dem Einblenden Klasse entfernen: Hover-Übergänge der Karten gelten wieder
        el.classList.remove('reveal', 'in');
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', done);
      });
      hidden.push(el);
      io.observe(el);
    });
    // Sprung per Link innerhalb der Seite: alles Versteckte freigeben, damit kein Ziel leer bleibt
    window.addEventListener('hashchange', function () { hidden.forEach(release); });

    // Hochzählende Kennzahlen: Endzahl steht im HTML, der Zähler ist nur Verbesserung
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          co.unobserve(e.target);
          var el = e.target;
          var end = Number.parseInt(el.getAttribute('data-count'), 10);
          if (!Number.isFinite(end)) return;
          var text = el.textContent;
          var start = null;
          var step = function (t) {
            if (start === null) start = t;
            var p = Math.min((t - start) / 1400, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = p < 1 ? String(Math.round(end * eased)) : text;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    }

    var flow = document.querySelector('[data-flow]');
    if (flow) {
      Array.prototype.forEach.call(flow.children, function (li, i) { li.style.setProperty('--i', i); });
      flow.classList.add('js-flow');
      var fo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { flow.classList.add('run'); fo.disconnect(); }
      }, { threshold: 0.4 });
      fo.observe(flow);
    }
  }

  // Fester Aktionsbalken (nur schmale Bildschirme per CSS): nach dem Hero sichtbar, am Kontaktabschnitt weg
  var bar = document.querySelector('[data-action-bar]');
  var heroEl = document.querySelector('.hero');
  if (bar && heroEl && 'IntersectionObserver' in window) {
    var pastHero = false;
    var atContact = false;
    var paintBar = function () { bar.classList.toggle('on', pastHero && !atContact); };
    bar.hidden = false;
    document.body.classList.add('has-action-bar');
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      paintBar();
    }).observe(heroEl);
    var contact = document.getElementById('kontakt');
    if (contact) {
      new IntersectionObserver(function (entries) {
        atContact = entries[entries.length - 1].isIntersecting;
        paintBar();
      }).observe(contact);
    }
  }
})();
