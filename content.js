(() => {
  'use strict';

  // Teksty pozycji menu w różnych językach interfejsu YouTube (porównywane po normalizacji, "zawiera").
  const PATTERNS = {
    video: [
      'nie interesuje mnie', 'not interested', 'kein interesse', 'pas intéressé', 'pas interesse',
      'no me interesa', 'non mi interessa', 'não tenho interesse', 'nao tenho interesse',
      'не цікавить', 'не интересует', 'nemám zájem', 'nemam zajem', 'nezaujíma ma',
      'nem érdekel', 'niet geïnteresseerd', 'ilgilenmiyorum', 'nu mă interesează'
    ],
    channel: [
      'nie polecaj kanału', 'nie polecaj kanalu', "don't recommend channel", 'do not recommend channel',
      'kanal nicht empfehlen', 'ne pas recommander la chaîne', 'no recomendar canal',
      'non consigliare il canale', 'não recomendar canal', 'nao recomendar canal',
      'не рекомендувати канал', 'не рекомендовать', 'nedoporučovat kanál', 'neodporúčať kanál',
      'ne ajánld a csatornát', 'kanaal niet aanbevelen', 'kanalı önerme', 'nu recomanda canalul'
    ]
  };

  const ITEM_SEL = [
    'yt-lockup-view-model',
    'ytd-rich-item-renderer',
    'ytd-video-renderer',
    'ytd-compact-video-renderer',
    'ytd-grid-video-renderer'
  ].join(',');

  const MENU_BTN_SELS = [
    '.yt-lockup-metadata-view-model__menu-button button',
    '[class*="lockup-metadata-view-model"][class*="menu-button"] button',
    'ytd-menu-renderer #button-shape button',
    'ytd-menu-renderer yt-icon-button#button button',
    'ytd-menu-renderer yt-icon-button#button',
    '#menu ytd-menu-renderer button',
    '#menu button'
  ];

  let settings = { position: 'corner', always: true };

  // ---------- helpers ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const norm = (s) => (s || '')
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  const isVisible = (el) => !!el && el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== 'hidden';

  async function waitFor(fn, timeout = 2000, step = 40) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  function svg(paths) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    for (const [tag, attrs] of paths) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      s.appendChild(e);
    }
    return s;
  }

  const ICONS = {
    video: () => svg([
      ['path', { d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24' }],
      ['line', { x1: '1', y1: '1', x2: '23', y2: '23' }]
    ]),
    channel: () => svg([
      ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }],
      ['circle', { cx: '8.5', cy: '7', r: '4' }],
      ['line', { x1: '18', y1: '8', x2: '23', y2: '13' }],
      ['line', { x1: '23', y1: '8', x2: '18', y2: '13' }]
    ])
  };

  let toastTimer;
  function toast(msg) {
    let t = document.querySelector('.ytqa-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'ytqa-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3000);
  }

  // ---------- znajdowanie elementów YouTube ----------
  function getItems() {
    return [...document.querySelectorAll(ITEM_SEL)].filter((el) => {
      // ytd-rich-item-renderer z nowym yt-lockup-view-model w środku -> obsługujemy wewnętrzny
      if (el.tagName !== 'YT-LOCKUP-VIEW-MODEL' && el.querySelector('yt-lockup-view-model')) return false;
      // tylko filmy (bez shortsów, kanałów itp.)
      return !!el.querySelector('a[href*="/watch?v="]');
    });
  }

  // Etykiety przycisku ⋮ (aria-label) w różnych językach – zapas, gdy zmienią się klasy.
  const MENU_LABELS = [
    'więcej działań', 'menu czynności', 'działania', 'more actions', 'action menu', 'actions',
    'weitere aktionen', 'aktionsmenü', "plus d'actions", "menu d'actions", 'más acciones',
    'menú de acciones', 'altre azioni', 'menu azioni', 'mais ações', 'menu de ações',
    'інші дії', 'другие действия', 'další akce', 'ďalšie akcie', 'további műveletek',
    'meer acties', 'diğer işlemler', 'mai multe acțiuni'
  ];

  const usable = (b) => !b.closest('.ytqa-bar');

  function findMenuButton(item) {
    for (const sel of MENU_BTN_SELS) {
      const b = [...item.querySelectorAll(sel)].find(usable);
      if (b) return b;
    }
    const btns = [...item.querySelectorAll('button, [role="button"]')].filter(usable);
    const byLabel = btns.find((b) => {
      const l = norm(b.getAttribute('aria-label'));
      return l && MENU_LABELS.some((p) => l.includes(p));
    });
    if (byLabel) return byLabel;
    // ostatnia deska ratunku: przycisk otwierający menu w części z opisem
    return btns.find((b) => b.getAttribute('aria-haspopup') && !b.closest('a[href*="/watch"]')) || null;
  }

  // Niektóre wersje YouTube renderują ⋮ dopiero po najechaniu na kartę.
  function hover(item) {
    const targets = [item, item.querySelector('yt-lockup-metadata-view-model, #details, #meta')].filter(Boolean);
    for (const t of targets) {
      for (const type of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'mousemove']) {
        const Ctor = type.startsWith('pointer') ? PointerEvent : MouseEvent;
        t.dispatchEvent(new Ctor(type, { bubbles: true, composed: true }));
      }
    }
  }

  function findMenuEntry(kind) {
    const pats = PATTERNS[kind];
    const cands = document.querySelectorAll(
      'ytd-menu-service-item-renderer, yt-list-item-view-model, tp-yt-paper-item, [role="menuitem"]'
    );
    for (const el of cands) {
      if (el.closest('.ytqa-bar') || !isVisible(el)) continue;
      const txt = norm(el.textContent);
      if (!txt || txt.length > 80) continue;
      if (pats.some((p) => txt.includes(norm(p)))) {
        return el.querySelector('[role="menuitem"], button, tp-yt-paper-item') || el;
      }
    }
    return null;
  }

  function closeMenu() {
    const opts = { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, composed: true };
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', opts));
    document.dispatchEvent(new KeyboardEvent('keydown', opts));
  }

  // ---------- akcja ----------
  let queue = Promise.resolve();
  const enqueue = (fn) => {
    const p = queue.then(fn, fn);
    queue = p.catch(() => {});
    return p;
  };

  async function runAction(bar, fallbackItem, kind) {
    // YouTube potrafi podmienić element karty – bierz aktualnego rodzica paska.
    const item = (bar.isConnected && bar.closest(ITEM_SEL)) || fallbackItem;
    let menuBtn = findMenuButton(item);
    if (!menuBtn) {
      hover(item);
      menuBtn = await waitFor(() => findMenuButton(item), 1000);
    }
    if (!menuBtn) {
      console.warn('[ytqa] Nie znaleziono przycisku ⋮ w:', item);
      throw new Error('Nie znaleziono przycisku ⋮ dla tego filmu.');
    }

    const html = document.documentElement;
    html.classList.add('ytqa-busy'); // ukrywa wyskakujące menu na czas operacji
    try {
      menuBtn.click();
      const entry = await waitFor(() => findMenuEntry(kind), 2500);
      if (!entry) {
        closeMenu();
        throw new Error(kind === 'video'
          ? 'Brak opcji „Nie interesuje mnie” w menu tego elementu.'
          : 'Brak opcji „Nie polecaj kanału” w menu tego elementu.');
      }
      entry.click();
      await sleep(300);
    } finally {
      setTimeout(() => html.classList.remove('ytqa-busy'), 200);
    }
  }

  function makeButton(item, kind) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ytqa-btn ytqa-' + kind;
    const label = kind === 'video' ? 'Nie interesuje mnie' : 'Nie polecaj kanału';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.appendChild(ICONS[kind]());
    const span = document.createElement('span');
    span.className = 'ytqa-label';
    span.textContent = label;
    b.appendChild(span);

    // Nie pozwól YouTube potraktować kliknięcia jako wejścia w film / podglądu.
    for (const ev of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'dblclick']) {
      b.addEventListener(ev, (e) => e.stopPropagation());
    }
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (b.classList.contains('ytqa-loading') || b.classList.contains('ytqa-done')) return;
      b.classList.add('ytqa-loading');
      enqueue(() => runAction(b.closest('.ytqa-bar'), item, kind))
        .then(() => { b.classList.remove('ytqa-loading'); b.classList.add('ytqa-done'); })
        .catch((err) => { b.classList.remove('ytqa-loading'); toast(err.message || String(err)); });
    }, true);
    return b;
  }

  function inject(item) {
    if (item.querySelector('.ytqa-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'ytqa-bar';
    bar.appendChild(makeButton(item, 'video'));
    bar.appendChild(makeButton(item, 'channel'));

    if (settings.position === 'below') {
      bar.classList.add('ytqa-below');
      const metaBlock = item.querySelector('ytd-video-meta-block');
      const lockupText = item.querySelector('yt-lockup-metadata-view-model [class*="text-container"]');
      const fallback = item.querySelector('yt-lockup-metadata-view-model, .yt-lockup-view-model__metadata, #meta, .metadata, #details');
      if (lockupText) lockupText.appendChild(bar);
      else if (metaBlock) metaBlock.after(bar);
      else if (fallback) fallback.appendChild(bar);
      else return;
    } else {
      // Prawy dolny róg całej karty (obok tekstu), poza miniaturką –
      // podgląd odtwarzany po najechaniu na miniaturkę go nie zasłoni.
      bar.classList.add('ytqa-corner');
      item.classList.add('ytqa-host');
      item.appendChild(bar);
    }
    item.classList.add('ytqa-item');
  }

  function scan() {
    for (const item of getItems()) inject(item);
  }

  function reset() {
    document.querySelectorAll('.ytqa-bar').forEach((b) => b.remove());
    document.querySelectorAll('.ytqa-item').forEach((e) => e.classList.remove('ytqa-item'));
    document.querySelectorAll('.ytqa-host').forEach((e) => e.classList.remove('ytqa-host'));
  }

  function applySettings() {
    document.documentElement.classList.toggle('ytqa-always', !!settings.always);
  }

  // ---------- start ----------
  let scanTimer;
  const scheduleScan = () => {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scan, 250);
  };

  chrome.storage.sync.get(settings, (s) => {
    settings = Object.assign(settings, s);
    applySettings();
    scan();
    new MutationObserver(scheduleScan).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('yt-navigate-finish', scheduleScan);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const k in changes) settings[k] = changes[k].newValue;
    applySettings();
    reset();
    scan();
  });
})();
