(function () {
  'use strict';

  var KEY = 'sharptab.settings.v1';
  var MONO = "ui-monospace, 'Cascadia Code', 'JetBrains Mono', 'Fira Code', Consolas, Menlo, 'DejaVu Sans Mono', monospace";

  // Fonts grouped for the dropdown. "Bundled" ones ship inside the extension (fonts/ folder),
  // so they work on every computer. "System" ones only work if the OS has them.
  var FONT_GROUPS = [
    { label: 'Bundled (always work)', fonts: {
      anonpro:   { label: 'Anonymous Pro',    stack: "'Anonymous Pro', monospace" },
      dejavumono:{ label: 'DejaVu Sans Mono', stack: "'DejaVu Sans Mono', monospace" },
      libmono:   { label: 'Liberation Mono',  stack: "'Liberation Mono', monospace" },
      anton:     { label: 'Anton',            stack: "'Anton', Impact, sans-serif" },
      archivo:   { label: 'Archivo Black',    stack: "'Archivo Black', sans-serif" },
      poppins:   { label: 'Poppins',          stack: "'Poppins', sans-serif" },
      montserrat:{ label: 'Montserrat',       stack: "'Montserrat', sans-serif" },
      roboto:    { label: 'Roboto',           stack: "'Roboto', sans-serif" },
      dmsans:    { label: 'DM Sans',          stack: "'DM Sans', sans-serif" },
      lora:      { label: 'Lora (serif)',     stack: "'Lora', serif" },
      bitter:    { label: 'Bitter (serif)',   stack: "'Bitter', serif" }
    } },
    { label: 'System (depends on your OS)', fonts: {
      mono:      { label: 'Monospace (system)', stack: MONO },
      courier:   { label: 'Courier New',      stack: "'Courier New', Courier, monospace" },
      consolas:  { label: 'Consolas / Menlo', stack: "Consolas, Menlo, Monaco, monospace" },
      arial:     { label: 'Arial / Helvetica', stack: "Arial, Helvetica, sans-serif" },
      verdana:   { label: 'Verdana',          stack: "Verdana, Geneva, sans-serif" },
      georgia:   { label: 'Georgia (serif)',  stack: "Georgia, 'Times New Roman', serif" },
      impact:    { label: 'Impact',           stack: "Impact, 'Arial Narrow Bold', sans-serif" }
    } }
  ];
  var FONTS = {};
  FONT_GROUPS.forEach(function (g) { Object.keys(g.fonts).forEach(function (k) { FONTS[k] = g.fonts[k]; }); });

  var ENGINES = {
    google:     { name: 'Google',     url: 'https://www.google.com/search?q=' },
    duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
    bing:       { name: 'Bing',       url: 'https://www.bing.com/search?q=' },
    brave:      { name: 'Brave',      url: 'https://search.brave.com/search?q=' },
    ecosia:     { name: 'Ecosia',     url: 'https://www.ecosia.org/search?q=' }
  };

  var DEFAULTS = {
    theme: 'bw-terminal',
    logoText: 'Google',
    fontPreset: 'mono',   // a FONTS key, 'custom' (system name), 'upload' (show uploader), or 'up:<uploaded font name>'
    customFont: '',
    logoSize: 84,
    logoWeight: 400,
    logoSpacing: 0,
    logoColor: 'accent',
    uppercase: false,
    cursor: false,
    engine: 'google',
    searchWidth: 640,
    searchUsesLogoFont: false,
    showClock: false
  };

  function $(id) { return document.getElementById(id); }

  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    return Object.assign({}, DEFAULTS, saved);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var S = load();
  if (!FONTS[S.fontPreset] && S.fontPreset !== 'custom' && S.fontPreset !== 'upload' && String(S.fontPreset).indexOf('up:') !== 0) S.fontPreset = 'mono';
  var root = document.documentElement;

  // ---------- uploaded fonts (IndexedDB) ----------
  var DB_NAME = 'sharptab-fonts', STORE = 'fonts';
  var uploaded = {};   // name -> { name, face }

  function openDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore(STORE, { keyPath: 'name' }); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function dbDo(mode, fn) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, mode);
        var r = fn(tx.objectStore(STORE));
        tx.oncomplete = function () { resolve(r && r.result); db.close(); };
        tx.onerror = tx.onabort = function () { reject(tx.error); db.close(); };
      });
    });
  }

  function registerFont(name, buffer) {
    var face = new FontFace(name, buffer);
    return face.load().then(function () {
      if (uploaded[name]) document.fonts.delete(uploaded[name].face);
      document.fonts.add(face);
      uploaded[name] = { name: name, face: face };
    });
  }

  function loadUploadedFonts() {
    return dbDo('readonly', function (store) { return store.getAll(); }).then(function (rows) {
      return Promise.all((rows || []).map(function (r) {
        return registerFont(r.name, r.data.slice(0)).catch(function () {});
      }));
    }).catch(function () {});
  }

  function setMsg(text, isErr) {
    var m = $('uploadMsg');
    m.textContent = text || '';
    m.classList.toggle('err', !!isErr);
  }

  function handleFiles(files) {
    var list = Array.from(files || []);
    if (!list.length) return;
    var last = null;
    var chain = Promise.resolve();
    list.forEach(function (file) {
      chain = chain.then(function () {
        if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) throw new Error(file.name + ': not a .ttf/.otf/.woff/.woff2 file');
        var name = file.name.replace(/\.[^.]+$/, '').replace(/["\\]/g, '').trim();
        if (!name) throw new Error('Bad file name');
        return file.arrayBuffer().then(function (buf) {
          return registerFont(name, buf.slice(0)).then(function () {
            return dbDo('readwrite', function (store) { return store.put({ name: name, data: buf }); });
          }).then(function () { last = name; });
        }).catch(function (e) {
          throw new Error(file.name + ': could not read this font file');
        });
      });
    });
    chain.then(function () {
      if (last) { S.fontPreset = 'up:' + last; save(); }
      setMsg('Loaded ' + (last || '') + (list.length > 1 ? ' (+' + (list.length - 1) + ' more)' : ''));
      rebuildFontSelect(); syncControls(); apply();
    }).catch(function (e) {
      setMsg(e.message, true);
      rebuildFontSelect(); syncControls(); apply();
    }).then(function () { $('fontFile').value = ''; });
  }

  function removeFont(name) {
    dbDo('readwrite', function (store) { return store.delete(name); }).then(function () {
      if (uploaded[name]) document.fonts.delete(uploaded[name].face);
      delete uploaded[name];
      if (S.fontPreset === 'up:' + name) S.fontPreset = 'upload';
      save(); setMsg('Removed ' + name);
      rebuildFontSelect(); syncControls(); apply();
    }).catch(function () { setMsg('Could not remove ' + name, true); });
  }

  // ---------- theme / font helpers ----------
  function getTheme() {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === S.theme) return THEMES[i];
    return THEMES[0];
  }

  function logoStack() {
    var p = S.fontPreset;
    if (p === 'custom') {
      var name = String(S.customFont || '').trim().replace(/["\\]/g, '');
      return name ? '"' + name + '", ' + MONO : MONO;
    }
    if (p.indexOf('up:') === 0) {
      var up = p.slice(3);
      return uploaded[up] ? '"' + up + '", ' + MONO : MONO;
    }
    return (FONTS[p] || FONTS.mono).stack;
  }

  function renderLogo() {
    var logo = $('logo');
    logo.textContent = '';
    var idx = 0;
    Array.from(S.logoText || '').forEach(function (ch) {
      var span = document.createElement('span');
      span.textContent = ch;
      if (S.logoColor === 'multi' && ch.trim() !== '') {
        span.style.color = 'var(--c' + ((idx % 4) + 1) + ')';
        idx++;
      }
      logo.appendChild(span);
    });
    logo.dataset.color = S.logoColor;
    logo.classList.toggle('upper', !!S.uppercase);
    logo.classList.toggle('cursor', !!S.cursor);
    logo.setAttribute('aria-label', S.logoText || '');
  }

  function applyTheme() {
    var t = getTheme();
    var s = root.style;
    s.setProperty('--bg', t.bg);
    s.setProperty('--surface', t.surface);
    s.setProperty('--border', t.border);
    s.setProperty('--text', t.text);
    s.setProperty('--muted', t.muted);
    s.setProperty('--accent', t.accent);
    t.logo.forEach(function (c, i) { s.setProperty('--c' + (i + 1), c); });
    s.colorScheme = t.dark ? 'dark' : 'light';
    document.querySelectorAll('.theme-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.id === t.id));
    });
  }

  function renderFontList() {
    var ul = $('fontList');
    ul.textContent = '';
    Object.keys(uploaded).sort().forEach(function (name) {
      var li = document.createElement('li');
      var sp = document.createElement('span');
      sp.textContent = name;
      sp.title = name;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'remove';
      btn.addEventListener('click', function () { removeFont(name); });
      li.appendChild(sp); li.appendChild(btn);
      ul.appendChild(li);
    });
  }

  function apply() {
    applyTheme();
    var s = root.style;
    s.setProperty('--logo-font', logoStack());
    s.setProperty('--logo-size', S.logoSize + 'px');
    s.setProperty('--logo-weight', S.logoWeight);
    s.setProperty('--logo-spacing', S.logoSpacing + 'px');
    s.setProperty('--search-w', S.searchWidth + 'px');
    document.body.classList.toggle('search-logo-font', !!S.searchUsesLogoFont);
    $('customFontRow').hidden = S.fontPreset !== 'custom';
    $('uploadRow').hidden = !(S.fontPreset === 'upload' || S.fontPreset.indexOf('up:') === 0);
    var eng = ENGINES[S.engine] || ENGINES.google;
    $('q').placeholder = 'Search ' + eng.name + ' or type a URL';
    document.querySelectorAll('[data-out]').forEach(function (o) {
      var k = o.dataset.out;
      o.textContent = S[k] + (k === 'logoSize' || k === 'logoSpacing' || k === 'searchWidth' ? 'px' : '');
    });
    renderLogo();
    renderFontList();
    updateClock();
  }

  // ---- clock ----
  function updateClock() {
    var el = $('clock');
    if (!S.showClock) { el.textContent = ''; return; }
    var d = new Date();
    el.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  setInterval(updateClock, 1000);

  // ---- build UI ----
  var grid = $('themeGrid');
  THEMES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-btn';
    b.dataset.id = t.id;
    var sw = document.createElement('span');
    sw.className = 'sw';
    sw.style.borderColor = t.border;
    [t.bg, t.surface, t.accent, t.text].forEach(function (c) {
      var i = document.createElement('i');
      i.style.background = c;
      sw.appendChild(i);
    });
    var label = document.createElement('span');
    label.textContent = t.name;
    b.appendChild(sw);
    b.appendChild(label);
    b.addEventListener('click', function () { S.theme = t.id; save(); apply(); });
    grid.appendChild(b);
  });

  function opt(value, text) {
    var o = document.createElement('option');
    o.value = value; o.textContent = text;
    return o;
  }
  function rebuildFontSelect() {
    var sel = $('fontPreset');
    sel.textContent = '';
    var names = Object.keys(uploaded).sort();
    if (names.length) {
      var gu = document.createElement('optgroup');
      gu.label = 'My uploaded fonts';
      names.forEach(function (n) { gu.appendChild(opt('up:' + n, n)); });
      sel.appendChild(gu);
    }
    var ga = document.createElement('optgroup');
    ga.label = 'Add your own';
    ga.appendChild(opt('upload', 'Custom: upload a font file...'));
    ga.appendChild(opt('custom', 'Custom: installed font by name...'));
    sel.appendChild(ga);
    FONT_GROUPS.forEach(function (g) {
      var og = document.createElement('optgroup');
      og.label = g.label;
      Object.keys(g.fonts).forEach(function (k) { og.appendChild(opt(k, g.fonts[k].label)); });
      sel.appendChild(og);
    });
  }
  rebuildFontSelect();

  var engSel = $('engineSel');
  Object.keys(ENGINES).forEach(function (k) { engSel.appendChild(opt(k, ENGINES[k].name)); });

  function syncControls() {
    document.querySelectorAll('[data-key]').forEach(function (el) {
      var v = S[el.dataset.key];
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
    });
  }

  document.querySelectorAll('[data-key]').forEach(function (el) {
    el.addEventListener('input', function () {
      var k = el.dataset.key;
      if (el.type === 'checkbox') S[k] = el.checked;
      else if (el.type === 'range') S[k] = Number(el.value);
      else S[k] = el.value;
      save();
      apply();
    });
  });

  $('fontFile').addEventListener('change', function (e) { handleFiles(e.target.files); });

  $('reset').addEventListener('click', function () {
    S = Object.assign({}, DEFAULTS);
    save(); syncControls(); apply();
  });

  // ---- panel open/close ----
  var panel = $('panel');
  function openPanel() { panel.hidden = false; $('closePanel').focus(); }
  function closePanel() { panel.hidden = true; $('q').focus(); }
  $('gear').addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  $('closePanel').addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  document.addEventListener('mousedown', function (e) {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== $('gear')) panel.hidden = true;
  });

  // ---- search ----
  $('searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('q').value.trim();
    if (!v) return;
    var url;
    if (/^https?:\/\//i.test(v)) url = v;
    else if (/^[^\s\/]+\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(v)) url = 'https://' + v;
    else url = (ENGINES[S.engine] || ENGINES.google).url + encodeURIComponent(v);
    window.location.href = url;
  });

  // First paint with what we have, then re-apply once uploaded fonts are registered.
  syncControls();
  apply();
  loadUploadedFonts().then(function () {
    rebuildFontSelect(); syncControls(); apply();
  });
})();
