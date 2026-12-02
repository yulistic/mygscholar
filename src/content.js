// Reformats the paper list of a Google Scholar profile page.
// Scholar's own nodes are left in place (hidden with CSS); ours carry the class "gsf".
(() => {
  'use strict';
  const G = globalThis.GSF;
  const tbody = document.getElementById('gsc_a_b');
  const nameEl = document.getElementById('gsc_prf_in');
  if (!G || !tbody || !nameEl) return;

  const CACHE_TTL = 30 * 24 * 3600 * 1000;
  const WORKERS = 3; // concurrent detail-page requests
  const GAP = 100; // ms a worker waits before its next request
  // After Scholar refuses a request ("unusual traffic"), make no requests for this long,
  // across page loads and tabs. Asking again right away only extends the block.
  const BACKOFF = 6 * 3600 * 1000;
  const root = document.documentElement;
  const details = new Map(); // citation id -> { authors, venue, t }
  const queue = [];
  const queued = new Set();
  let opts = { ...G.DEFAULT_OPTIONS };
  let owners = [];
  let customRules = [];
  let active = 0;
  let blocked = false; // set when Scholar stops answering, or while a backoff is in effect

  // False once the extension has been reloaded or removed while this page stayed open.
  // The old script can no longer reach chrome.*; it stops quietly until the page is reloaded.
  const alive = () => !!(chrome.runtime && chrome.runtime.id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    e.className = 'gsf ' + cls;
    if (text != null) e.textContent = text;
    return e;
  };

  function applyOptions(o) {
    opts = { ...G.DEFAULT_OPTIONS, ...o };
    owners = G.ownerNames(nameEl.textContent, opts.aliases);
    customRules = G.parseCustomRules(opts.customRules);
    root.classList.toggle('gsf-on', !!opts.enabled);
    root.dataset.gsfHl = opts.highlight;
  }

  function read(tr) {
    const a = tr.querySelector('a.gsc_a_at');
    if (!a) return null;
    const td = a.closest('td');
    const grays = td.querySelectorAll(':scope > div.gs_gray');
    return {
      a,
      td,
      id: G.citationId(a.getAttribute('href')),
      authors: grays[0] ? grays[0].textContent : '',
      venue: grays[1] ? grays[1].textContent : '',
      year: (tr.querySelector('.gsc_a_y')?.textContent || '').trim(),
    };
  }

  function render(tr) {
    const r = read(tr);
    if (!r) return;
    const d = details.get(r.id);
    const authors = (d && d.authors) || r.authors;
    const venue = (d && d.venue) || r.venue;
    const short = G.shortVenue(venue, customRules) || G.shortVenue(r.venue, customRules);

    r.td.querySelectorAll(':scope > .gsf').forEach((e) => e.remove());

    const badge = el('span', 'gsf-venue', [short, r.year].filter(Boolean).join(' '));
    badge.title = venue;
    r.a.before(badge);

    const line = el('div', 'gsf-authors');
    G.splitAuthors(authors).forEach((name, i) => {
      if (i) line.append(', ');
      line.append(G.isOwner(name, owners) ? el('span', 'gsf-me', name) : name);
    });
    r.a.after(line);

    // Bottom line: the venue's full name, whether or not a short name was found.
    const full = G.fullVenue(venue);
    if (full) line.after(el('div', 'gsf-fullvenue', full));
    tr.classList.add('gsf-row');
  }

  async function fetchDetails(href) {
    const u = new URL(href, location.origin);
    u.searchParams.set('hl', 'en'); // field labels are localized; parse the English ones
    const res = await fetch(u, { credentials: 'same-origin' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const fields = {};
    doc.querySelectorAll('#gsc_oci_table .gs_scl').forEach((row) => {
      const k = row.querySelector('.gsc_oci_field')?.textContent.trim();
      const v = row.querySelector('.gsc_oci_value')?.textContent.trim();
      if (k && v) fields[k] = v;
    });
    if (!Object.keys(fields).length) throw new Error('no detail table (rate limited?)');
    return G.pickDetails(fields);
  }

  // A few requests at a time with a short pause between them: Scholar blocks bursts.
  // Scholar has no way to get these details for a whole list in one request.
  async function work(job) {
    try {
      const d = { ...(await fetchDetails(job.href)), t: Date.now() };
      details.set(job.id, d);
      chrome.storage.local.set({ ['d:' + job.id]: d });
      if (job.tr.isConnected) render(job.tr);
    } catch (e) {
      blocked = true;
      if (alive()) {
        chrome.storage.local.set({ blockedUntil: Date.now() + BACKOFF });
        console.warn('[Tidy Scholar] stopped loading paper details for 6 hours:', e.message);
      }
    }
    await new Promise((r) => setTimeout(r, GAP));
  }

  function pump() {
    while (alive() && active < WORKERS && queue.length && !blocked) {
      active++;
      work(queue.shift()).finally(() => {
        active--;
        pump();
      });
    }
  }

  // Called once a row scrolls into view.
  async function want(tr) {
    const r = read(tr);
    if (!alive() || !r || !r.id || !opts.enabled || opts.fetch === 'off' || details.has(r.id)) return;
    if (opts.fetch === 'truncated') {
      const known = G.shortVenue(r.venue, customRules);
      if (!G.isTruncated(r.authors) && (known || !G.isTruncated(r.venue))) return;
    }
    const key = 'd:' + r.id;
    const hit = (await chrome.storage.local.get(key))[key];
    if (hit && Date.now() - hit.t < CACHE_TTL) {
      details.set(r.id, hit);
      render(tr);
      return;
    }
    if (blocked || queued.has(r.id)) return;
    queued.add(r.id);
    queue.push({ tr, id: r.id, href: r.a.href });
    pump();
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        want(e.target);
      }
    },
    { rootMargin: '800px' } // start a screen or so ahead of the viewport
  );

  function setup(rows) {
    for (const tr of rows) {
      render(tr);
      io.unobserve(tr);
      io.observe(tr);
    }
  }
  const allRows = () => tbody.querySelectorAll('tr.gsc_a_tr');

  // "Show more" appends rows to the same tbody.
  new MutationObserver((muts) => {
    const added = [];
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('tr.gsc_a_tr')) added.push(n);
    if (added.length) setup(added);
  }).observe(tbody, { childList: true });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    const next = { ...opts };
    for (const k of Object.keys(changes)) next[k] = changes[k].newValue;
    applyOptions(next);
    setup(allRows());
  });

  Promise.all([chrome.storage.sync.get(G.DEFAULT_OPTIONS), chrome.storage.local.get('blockedUntil')]).then(([o, b]) => {
    blocked = (b.blockedUntil || 0) > Date.now();
    applyOptions(o);
    setup(allRows());
  });
})();
