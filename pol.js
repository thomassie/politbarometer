/* German Democracy Lab: "What changes between the poll and the projection?" (project name Politbarometer; D3 v7),
   drawn into one element:

     <div id="politbarometer" data-base="https://<data host>/"></div>

   data-base       where data/*.json live (default: next to the page)
   data-header     "false" leaves out the built-in title (when the host page has its own)
   data-layout     "standalone" adds the page's own width and side gutters

   Reads data/*.json, written by pipeline/run.py from mart.de_poll_* (MotherDuck). No database access here.
   Forschungsgruppe Wahlen (FGW) publishes two sets of party shares from each Politbarometer survey: voting
   intention ("politische Stimmung", the weighted answers) and the projection ("Projektion", its estimate of an
   election held that Sunday). The gap is always the same party across the two measures of one survey:
   projection minus voting intention. Words: "voting intention" for FGW's published measure everywhere (also in
   tooltips and downloads), "survey responses" only for the answers given in the interviews.
   The three charts share one state: period, parties, and the poll under the cursor (hover, click or tap to keep
   it, arrow keys to step, Escape to let go). Their headlines and counts are computed from what is shown. The four
   sections after them always cover the whole series and say so. Styles: pol.css (scoped under .pol). */
(function () {
  'use strict';

  const root = document.getElementById('politbarometer');
  if (!root || typeof d3 === 'undefined') return;
  const BASE = root.dataset.base ? root.dataset.base.replace(/\/?$/, '/') : '';
  root.classList.add('pol');
  if (root.dataset.layout === 'standalone') root.classList.add('pol--standalone');

  const DOT = '<svg class="title-dot" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><circle cx="5" cy="5" r="5"/></svg>';
  // A heading that is a question ends in a question mark whose point is the red dot, as the site's own titles do: the
  // hook is the font's "?" cut off above its point (SVG text sits exactly on its baseline, whatever the font), the
  // point is the same drawn circle as .title-dot, centred under the hook's stem (0.271em in Arial and its fallbacks).
  let qn = 0;
  const QDOT = () => {
    const id = 'pol-q' + (++qn);
    return `<svg class="title-q" role="img" aria-label="?" focusable="false"><clipPath id="${id}"><rect x="-0.2em" y="-0.6em" width="1.2em" height="1.21em"/></clipPath><text x="0" y="0.75em" clip-path="url(#${id})">?</text><circle cx="0.271em" cy="0.69em" r="0.06em"/></svg>`;
  };
  const FGW = 'https://www.forschungsgruppe.de/';
  const FGW_FILES = FGW + 'Umfragen/Politbarometer/Langzeitentwicklung_-_Themen_im_Ueberblick/Politik_I/';
  const FGW_ARCHIVE = FGW + 'Umfragen/Politbarometer/Archiv/';
  const CITE = 'Forschungsgruppe Wahlen: Politbarometer';
  const ZDF = 'https://www.zdf.de/magazine/politbarometer-344';
  const FGW_HOME = FGW + 'Startseite/';
  root.innerHTML = `
<div class="masthead wrap"${root.dataset.header === 'false' ? ' hidden' : ''}>
  <div class="masthead__text">
    <p class="eyebrow">German Democracy Lab</p>
    <h1>What changes between the poll and the projection${QDOT()}</h1>
    <p class="lede">One German election poll, two sets of party shares: what people told the pollsters, and what the pollsters expect them to do. Every <i>Politbarometer</i> since 2004.</p>
  </div>
</div>
<div class="wrap">
  <section class="block pol-intro" aria-labelledby="pol-h-intro">
    <div class="block__rail">
      <h2 id="pol-h-intro">How can one poll put two different parties in the lead${QDOT()}</h2>
      <p>In the German <i>Politbarometer</i> published on 10 December 2026, Grüne led the AfD by five percentage points on voting intention. In the projection, the AfD led Grüne by twelve. Both rankings came from the same survey.</p>
      <p class="pol-answer"><b>Voting intention is closer to what people told the pollsters.</b> The projection goes one step further. It estimates how people would vote if an election were held that Sunday.</p>
    </div>
    <div class="block__body pol-prose">
      <h3>What do people say?</h3>
      <p><a href="${ZDF}"><i>Politbarometer</i></a> is the name of a programme of the German public broadcaster ZDF. The surveys behind it are conducted for ZDF by <a href="${FGW_HOME}">Forschungsgruppe Wahlen</a> (FGW), a research institute in Mannheim. For a typical <i>Politbarometer</i>, FGW interviews around 1,250 people eligible to vote in Germany. One question, known as the <i lang="de">Sonntagsfrage</i>, asks them to imagine an election just a few days away.</p>
      <blockquote>If a federal election were held next Sunday, which party would you vote for?</blockquote>
      <h3>How do those answers become a measure of voting intention?</h3>
      <p>Imagine that younger voters make up a smaller share of the people interviewed than they do of the electorate. If every answer counted equally, younger voters would have too little influence on the result. Giving their answers a little more weight helps correct that imbalance.</p>
      <p>FGW takes account of how likely people were to be selected and how the sample compares with the electorate in terms of age, sex and education. The weighted answers to the Sunday question give <b>voting intention</b>. FGW calls this <i lang="de">politische Stimmung</i>, or political sentiment. It is already a weighted result, so it can differ from a simple count of the answers.</p>
      <h3>How does FGW arrive at the projection?</h3>
      <p>A voter might name one party today, feel a long-standing attachment to another and be considering a tactical vote. FGW asks further questions in the same survey about party ties, political beliefs and tactical considerations. Its model uses that information alongside voting intention to estimate each party&rsquo;s share of the vote. FGW calls this the <b>projection</b> (<i lang="de">Projektion</i>).</p>
      <p>The projection describes a hypothetical election at the time of the poll. The next scheduled election could still be years away.</p>
      <h3>What changed in the December poll?</h3>
      <div class="tablewrap pol-example" id="pol-example" tabindex="0" role="group" aria-label="The Politbarometer of 10 December 2026, party by party"></div>
      <p id="pol-example-text"></p>
      <p>Which measure came closer to the way people eventually voted? To find out, I compare both figures from the same pre-election poll with the official result.</p>
      <p class="note">Sources: FGW&rsquo;s <a href="${FGW}FAQ/">explanation of the two measures</a> and <a href="${FGW}Rund_um_die_Meinungsforschung/Methodik_Politbarometer/">survey methodology</a>. The <a href="${FGW_FILES}2_Stimmung.xlsx">voting intention</a> and <a href="${FGW_FILES}1_Projektion.xlsx">projection</a> figures: <i>Forschungsgruppe Wahlen: Politbarometer</i>, <span id="pol-example-src">published 10 December 2026</span>.</p>
    </div>
  </section>

  <div class="pol-controls" id="pol-controls">
    <div class="filters">
      <div class="seg" id="pol-period" role="group" aria-label="Period"></div>
      <div class="seg" id="pol-lines" role="group" aria-label="Lines"></div>
    </div>
    <div class="pol-parties" id="pol-parties" role="group" aria-label="Parties"></div>
    <div class="pol-controls__foot">
      <p class="note" id="pol-hint">Choose one or more parties. Move over a chart to compare the three figures of one poll; click or tap to keep a poll, use the arrow keys to move between polls and Escape to let go. Vertical lines mark federal elections, with the year above. &ldquo;Smoothed&rdquo; draws a trend on top of the published figures.</p>
      <button type="button" class="pol-reset" id="pol-reset">Reset</button>
    </div>
    <p class="note pol-pinned" id="pol-pinned" hidden></p>
    <p class="pol-live" id="pol-live" aria-live="polite"></p>
  </div>

  <section class="block" aria-labelledby="pol-h-proj">
    <div class="block__rail">
      <h2 id="pol-h-proj">Projection${DOT}</h2>
      <p>What share of the vote does FGW estimate each party would receive?</p>
      <p class="pol-finding" id="pol-proj-text"></p>
      <p class="note" id="pol-proj-note"></p>
    </div>
    <div class="block__body"><div class="chart pol-chart" id="pol-proj"></div></div>
  </section>

  <section class="block" aria-labelledby="pol-h-mood">
    <div class="block__rail">
      <h2 id="pol-h-mood">Voting intention${DOT}</h2>
      <p>What do the weighted answers to the Sunday question show? Same scale as the projection.</p>
      <p class="pol-finding" id="pol-mood-text"></p>
      <p class="note" id="pol-mood-note"></p>
    </div>
    <div class="block__body"><div class="chart pol-chart" id="pol-mood"></div></div>
  </section>

  <section class="block" aria-labelledby="pol-h-gap">
    <div class="block__rail">
      <h2 id="pol-h-gap">The gap${DOT}</h2>
      <p>How much higher or lower is the projection for each party in the same poll? Projection minus voting intention, in percentage points. Above zero, the projection is higher.</p>
      <p class="pol-finding" id="pol-gap-text"></p>
      <p class="note" id="pol-gap-note"></p>
    </div>
    <div class="block__body">
      <div class="chart pol-chart" id="pol-gap"></div>
      <details class="tableview" id="pol-table-details"><summary>Table: the polls shown</summary><div class="tablewrap" id="pol-table" tabindex="0" role="group" aria-label="The polls shown, party by party"></div></details>
      <p class="pol-download"><a id="pol-csv" href="#" download="politbarometer.csv">Download the figures shown (CSV)</a> <span class="note" id="pol-csv-note"></span></p>
    </div>
  </section>

  <section class="block" aria-labelledby="pol-h-often">
    <div class="block__rail">
      <h2 id="pol-h-often">How often, and by how much${QDOT()}</h2>
      <p>For every party with both figures in the same poll: how often the projection was higher, the same or lower, and how large the gap was. The size leaves the direction aside, so that gaps above and below zero cannot cancel each other out.</p>
      <p class="pol-finding" id="pol-often-text"></p>
      <p class="note">This section does not follow the filters above. Mean and median are the gap with its sign; size is the mean gap without its sign, in points. &ldquo;Each month once&rdquo; averages the polls of a calendar month first, so months with several polls do not count for more.</p>
    </div>
    <div class="block__body">
      <div class="filters">
        <div class="seg" id="pol-often-scope" role="group" aria-label="Period"></div>
        <div class="seg" id="pol-often-weight" role="group" aria-label="Weighting"></div>
      </div>
      <div class="pol-key" id="pol-often-key"></div>
      <div class="tablewrap pol-often" id="pol-often" tabindex="0" role="group" aria-label="The gap by party"></div>
    </div>
  </section>

  <section class="block" aria-labelledby="pol-h-since">
    <div class="block__rail">
      <h2 id="pol-h-since">How has the gap changed since 2004${QDOT()}</h2>
      <p>Every poll is a dot. For each year, the line marks the median gap and the band the middle half of the polls; &ldquo;Smoothed&rdquo; draws the trend through the polls instead of the yearly medians. Vertical lines are federal elections; the dashed line marks the first poll with online interviews.</p>
      <p class="pol-finding" id="pol-since-text"></p>
      <p class="note" id="pol-since-note"></p>
    </div>
    <div class="block__body">
      <div class="filters"><div class="seg" id="pol-since-party" role="group" aria-label="Party"></div><div class="seg" id="pol-since-lines" role="group" aria-label="Lines"></div></div>
      <div class="chart" id="pol-since"></div>
      <details class="tableview"><summary>Table: by electoral period and by survey mode</summary><div class="tablewrap" id="pol-since-table" tabindex="0" role="group" aria-label="The gap by electoral period and by survey mode"></div></details>
    </div>
  </section>

  <section class="block" aria-labelledby="pol-h-near">
    <div class="block__rail">
      <h2 id="pol-h-near">Does the gap narrow as election day approaches${QDOT()}</h2>
      <p>Each poll is assigned to the next federal election that actually took place, by the number of days between publication and election day. The polls of one election are averaged first; then every election counts once. Thin lines are single elections.</p>
      <p class="pol-finding" id="pol-near-text"></p>
      <p class="note">This looks back with hindsight: voters and pollsters may not have known the election date at the time, least of all before the early elections of 2005 and 2025. The cycle that ended in 2005 starts part-way through, in January 2004. Polls since the 2025 election are not included until the next election has taken place.</p>
    </div>
    <div class="block__body">
      <div class="filters">
        <div class="seg" id="pol-near-measure" role="group" aria-label="Measure"></div>
        <div class="seg" id="pol-near-variant" role="group" aria-label="Elections"></div>
      </div>
      <div class="pol-panelgrid" id="pol-near"></div>
      <details class="tableview"><summary>Table: every interval, with the elections behind it</summary><div class="tablewrap" id="pol-near-table" tabindex="0" role="group" aria-label="The gap by days to the election"></div></details>
    </div>
  </section>

  <section class="block" aria-labelledby="pol-h-result">
    <div class="block__rail">
      <h2 id="pol-h-result">Which measure came closer to the election result${QDOT()}</h2>
      <p>For each federal election since 2005: the last poll with both figures, and how far each was from the official result on average across the parties. A shorter distance is closer.</p>
      <p class="pol-finding" id="pol-result-text"></p>
      <p class="note" id="pol-result-note"></p>
    </div>
    <div class="block__body">
      <div class="filters">
        <div class="seg" id="pol-result-set" role="group" aria-label="Parties compared"></div>
        <div class="seg" id="pol-result-version" role="group" aria-label="Result of 2021"></div>
      </div>
      <div class="pol-key" id="pol-result-key"></div>
      <div class="chart" id="pol-result"></div>
      <details class="tableview"><summary>Table: every party in every election</summary><div class="tablewrap" id="pol-result-table" tabindex="0" role="group" aria-label="Both figures and the result, party by party"></div></details>
      <details class="tableview"><summary>Table: later projections published without voting intention</summary><div class="tablewrap" id="pol-late-table" tabindex="0" role="group" aria-label="Later projections"></div></details>
    </div>
  </section>

  <section class="block" aria-labelledby="pol-h-conv">
    <div class="block__rail">
      <h2 id="pol-h-conv">Did both figures come closer to the result before an election${QDOT()}</h2>
      <p>Every poll with both figures is compared with the official result of the election it led up to, by the number of days between publication and election day. The first panel counts every election once; the others show one election each.</p>
      <p class="pol-finding" id="pol-conv-text"></p>
      <p class="note" id="pol-conv-note"></p>
    </div>
    <div class="block__body">
      <div class="filters">
        <div class="seg" id="pol-conv-party" role="group" aria-label="Parties"></div>
        <div class="seg" id="pol-conv-variant" role="group" aria-label="Elections"></div>
      </div>
      <div class="pol-key" id="pol-conv-key"></div>
      <div class="pol-panelgrid" id="pol-conv"></div>
      <details class="tableview"><summary>Table: every election and interval</summary><div class="tablewrap" id="pol-conv-table" tabindex="0" role="group" aria-label="Both figures against the result, by days to the election"></div></details>
    </div>
  </section>

  <section class="foot glossary" aria-labelledby="pol-h-how">
    <div><h2 id="pol-h-how">Method and sources${DOT}</h2></div>
    <div>
      <dl id="pol-glossary"></dl>
      <p class="credit" id="pol-credit"></p>
    </div>
  </section>
</div>`;

  // ---------- section links and "↑ Top" (design guide 2.4; the same function on every page of this repository) ----------
  // One row of links to the sections, first thing in the embed, and "↑ Top" back to that row in every section but the
  // first. The links scroll by script and leave the address alone (where a page keeps its view in the hash, the hash is
  // the view's). A target stops 0.75rem below the host's sticky header, found from the element at the top of the window
  // (data-top-offset="…" on the container overrides it). o.items: [heading id, short text]; o.place(nav) puts the row
  // in; o.noTop: heading ids without "↑ Top"; o.topIn(h): where a heading's "↑ Top" goes (default: its section);
  // o.target(h): the element to bring into view (default: the heading); o.land(el, below): where it stops, in px from
  // the window's top (default: below the header).
  // Charts and maps drawn only when they come into view make the page grow while it scrolls and after it has stopped,
  // which moves the target down. So the scroll follows the target until it stands in its place, and then keeps it there
  // while the page above it grows, until the reader scrolls, taps, clicks or types, or 15 s have passed.
  function sectionLinks(o) {
    const nav = document.createElement('nav');
    nav.className = 'sec-nav' + (o.navClass ? ' ' + o.navClass : '');
    nav.id = o.id;
    nav.tabIndex = -1;
    nav.setAttribute('aria-label', 'On this page');
    nav.innerHTML = o.items.map(([id, text]) => '<a href="#' + id + '">' + text + '</a>').join('');
    o.place(nav);
    o.items.forEach(([id]) => {
      const h = root.querySelector('#' + id);
      if (!h || (o.noTop || []).includes(id)) return;
      const host = o.topIn ? o.topIn(h) : h.closest('section, footer');
      if (host) host.insertAdjacentHTML('afterbegin', '<a class="sec-top" href="#' + o.id + '">&uarr;&nbsp;Top</a>');
    });
    const headerBottom = () => {
      const set = Number(root.dataset.topOffset);
      if (root.dataset.topOffset != null && root.dataset.topOffset !== '' && Number.isFinite(set)) return set;
      let n = document.elementFromPoint(Math.round(window.innerWidth / 2), 2), bottom = 0;
      while (n && n !== document.body && n !== document.documentElement) {
        if (root.contains(n)) break;
        const pos = getComputedStyle(n).position;
        if (pos === 'fixed' || pos === 'sticky') { bottom = Math.max(0, n.getBoundingClientRect().bottom); break; }
        n = n.parentElement;
      }
      return bottom;
    };
    const scrollWin = (top, behavior) => { try { window.scrollTo({ top, behavior }); } catch (e) { window.scrollTo(0, top); } };
    const INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let unfollow = null;
    function go(el, focus) {
      if (unfollow) unfollow();
      // where the window has to be for el to stand in its place (as far as the page can scroll)
      const spot = () => {
        const below = headerBottom() + 12;
        const at = o.land && el !== nav ? o.land(el, below) : null;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        return Math.max(0, Math.min(max, Math.round(window.scrollY + el.getBoundingClientRect().top - (at == null ? below : at))));
      };
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      let y = spot(), last = window.scrollY, still = performance.now(), raf = 0, ro = null;
      scrollWin(y, behavior);
      if (focus) { if (!focus.hasAttribute('tabindex')) focus.setAttribute('tabindex', '-1'); focus.focus({ preventScroll: true }); }
      const stop = () => {
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        clearTimeout(timer);
        window.removeEventListener('scroll', onScroll);
        INPUT.forEach((t) => window.removeEventListener(t, stop, true));
        unfollow = null;
      };
      // while it scrolls: aim again whenever the target has moved
      const tick = (now) => {
        const w = spot();
        if (Math.abs(w - y) > 1) { y = w; scrollWin(y, behavior); }
        if (window.scrollY !== last) { last = window.scrollY; still = now; }
        if (now - still < 200) { raf = requestAnimationFrame(tick); return; }
        // stopped: stand exactly in place, then hold the place while the page above grows
        if (Math.abs(w - window.scrollY) > 1) scrollWin(w, 'instant');
        y = window.scrollY;
        if ('ResizeObserver' in window) { ro = new ResizeObserver(hold); ro.observe(root); }
        window.addEventListener('scroll', onScroll, { passive: true });
      };
      const hold = () => {
        const w = spot();
        if (Math.abs(w - window.scrollY) > 1) scrollWin(w, 'instant');
        y = window.scrollY;
      };
      // a scroll that is not ours ends the hold, unless the browser itself kept the target in place (scroll anchoring)
      const onScroll = () => {
        if (Math.abs(window.scrollY - y) <= 2) return;
        if (Math.abs(spot() - window.scrollY) <= 2) y = window.scrollY;
        else stop();
      };
      const timer = setTimeout(stop, 15000);
      INPUT.forEach((t) => window.addEventListener(t, stop, { capture: true, passive: true }));
      raf = requestAnimationFrame(tick);
      unfollow = stop;
    }
    root.addEventListener('click', (ev) => {
      const a = ev.target.closest('.sec-nav a, a.sec-top');
      if (!a || !root.contains(a) || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const t = root.querySelector(a.getAttribute('href'));
      if (!t) return;
      ev.preventDefault();
      if (t === nav) go(nav, nav);
      else go(o.target ? o.target(t) : t, t);
    });
    // a link to a section the current view hides is hidden too
    const sync = () => nav.querySelectorAll('a').forEach((a) => {
      const t = root.querySelector(a.getAttribute('href'));
      const off = !t || !!t.closest('[hidden]');
      if (a.hidden !== off) a.hidden = off;
    });
    sync();
    if ('MutationObserver' in window) new MutationObserver(sync).observe(root, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    return { go, nav };
  }

  // section links at the top and "↑ Top" in each later section
  sectionLinks({ id: 'pol-nav', place: (nav) => root.querySelector('.pol-intro').before(nav), noTop: ['pol-h-intro'],
    items: [['pol-h-intro', 'Two figures, one poll'], ['pol-h-proj', 'Projection'], ['pol-h-mood', 'Voting intention'], ['pol-h-gap', 'The gap'], ['pol-h-often', 'How often'], ['pol-h-since', 'Since 2004'], ['pol-h-near', 'Before an election'], ['pol-h-result', 'Closer to the result'], ['pol-h-conv', 'Towards the result'], ['pol-h-how', 'Method and sources']] });

  // ---------- helpers ----------
  const $ = (sel) => root.querySelector(sel.replace(/#([\w-]+)/g, '#pol-$1'));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = d3.format(',');
  const MINUS = '\u2212';
  const trim = (v, d) => { const s = v.toFixed(d); return d && /\.0+$/.test(s) ? s.replace(/\.0+$/, '') : s; };
  const pct = (v) => (v == null ? '–' : trim(v, Number.isInteger(v) ? 0 : 1) + '%');            // a published share
  const pct1 = (v) => (v == null ? '–' : v.toFixed(1) + '%');                                    // an official result
  const pp = (v, d = 0) => (v == null ? '–' : (v > 0 ? '+' : v < 0 ? MINUS : '') + (d ? Math.abs(v).toFixed(d) : trim(Math.abs(v), Number.isInteger(v) ? 0 : 1)));
  const abs1 = (v) => (v == null ? '–' : v.toFixed(1));
  const parseD = d3.timeParse('%Y-%m-%d');
  const dLong = d3.timeFormat('%-d %B %Y');
  const dShort = d3.timeFormat('%-d %b %Y');
  const dMonth = d3.timeFormat('%B %Y');
  const day = (s) => dLong(parseD(s));
  const dayS = (s) => dShort(parseD(s));
  const points = (v) => (Math.abs(v) === 1 ? 'point' : 'points');
  const times = (n, of) => (n === of ? (n === 1 ? 'the only poll' : `all ${num(n)} polls`) : `${num(n)} of ${num(of)} polls`);
  const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  // names inside a sentence, and short names where room is tight
  const THE = { cdu_csu: 'the CDU/CSU', spd: 'the SPD', gruene: 'Grüne', fdp: 'the FDP', linke: 'Die Linke', afd: 'the AfD', fw: 'Freie Wähler', bsw: 'the BSW', piraten: 'Piraten' };
  const SHORT = { cdu_csu: 'CDU/CSU', spd: 'SPD', gruene: 'Grüne', fdp: 'FDP', linke: 'Linke', afd: 'AfD', fw: 'FW', bsw: 'BSW', piraten: 'Piraten' };
  const ITS = (k) => (['gruene', 'fw', 'piraten'].includes(k) ? 'their' : 'its');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const MISSING = { empty: 'no figure in FGW’s file', no_release: 'no voting intention published', no_cell: 'not in FGW’s file', no_column: 'not in FGW’s file' };
  // FGW asks for its name with the survey period; where FGW's archive has no release for a poll, the publication date
  const period = (w) => (w.f0 && w.f1 ? `survey of ${dLong(parseD(w.f0)).replace(w.f0.slice(0, 7) === w.f1.slice(0, 7) ? / \S+ \d{4}$/ : w.f0.slice(0, 4) === w.f1.slice(0, 4) ? / \d{4}$/ : /$^/, '')} to ${day(w.f1)}` : `published ${day(w.d)}`);
  const periodS = (w) => (w.f0 && w.f1 ? `${dShort(parseD(w.f0)).replace(w.f0.slice(0, 7) === w.f1.slice(0, 7) ? / \S+ \d{4}$/ : w.f0.slice(0, 4) === w.f1.slice(0, 4) ? / \d{4}$/ : /$^/, '')}–${dayS(w.f1)}` : '');
  const sw = (k) => `<i class="pol-sw pol-b-${k}"></i>`;

  async function getJSON(path) {
    const r = await fetch(BASE + path + '?m=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not load ' + BASE + path + ' (' + r.status + ').');
    return r.json();
  }

  function onWidth(el, draw) {
    let last = -1;
    const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; draw(); } };
    if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(run)).observe(el);
    else window.addEventListener('resize', run);
    run();
    return () => { last = -1; run(); };
  }

  function tooltip(container) {
    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.hidden = true;
    tip.setAttribute('role', 'status');
    container.appendChild(tip);
    return {
      el: tip,                                                    // re-attached after each redraw empties the chart
      show(html, x, y) {
        tip.innerHTML = html;
        tip.hidden = false;
        const cw = container.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
        let left = x + 14;
        if (left + tw > cw) left = Math.max(0, x - tw - 14);
        let top = y - th - 12;
        if (top < 0) top = y + 16;
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
      },
      hide() { tip.hidden = true; },
    };
  }

  const state = { period: 'default', parties: new Set(), cursor: null, pin: null, tipIn: null,
    oftenScope: 'all', oftenWeight: 'poll', sinceParty: 'afd', nearMeasure: 'size', nearVariant: 'all', resultSet: 'comparable', resultVersion: 'main', convParty: 'all', convVariant: 'all', lines: 'raw' };
  const LISTENERS = { period: [], oftenScope: [], oftenWeight: [], sinceParty: [], nearMeasure: [], nearVariant: [], resultSet: [], resultVersion: [], convParty: [], convVariant: [], lines: [] };
  function fillSeg(el, items, key) {
    el.innerHTML = '';
    items.forEach(([v, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.v = v;
      b.dataset.key = key;
      b.setAttribute('aria-pressed', String(String(state[key]) === String(v)));
      b.addEventListener('click', () => setState(key, v));
      el.appendChild(b);
    });
  }
  function setState(key, v) {
    if (state[key] === v) return;
    state[key] = v;
    root.querySelectorAll(`.seg button[data-key="${key}"]`)
      .forEach((b) => b.setAttribute('aria-pressed', String(String(b.dataset.v) === String(v))));
    LISTENERS[key].forEach((fn) => fn());
  }
  const on = (keys, fn) => keys.forEach((k) => LISTENERS[k].push(fn));
  const table = (head, rows, cls) => `<table${cls ? ` class="${cls}"` : ''}><thead><tr>${head.map((h) => `<th scope="col"${h[1] ? ' class="num"' : ''}>${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;

  // ---------- data ----------
  let D = null;   // { parties, P, waves, byDate, events, elections, modeChange, stats, countdown, countdownEl, acc, accSum, late, meta }
  function prepare([parties, events, waves, series, stats, countdown, countdownEl, acc, accSum, late, meta, dist, distEl]) {
    const P = {};
    parties.forEach((p) => { P[p.k] = p; });
    waves.forEach((w, i) => { w.i = i; w.t = parseD(w.d); w.v = {}; });
    const byDate = new Map(waves.map((w) => [w.d, w]));
    series.forEach((r) => {
      r.g = r.p != null && r.m != null ? Math.round(100 * (r.p - r.m)) / 100 : null;
      byDate.get(r.d).v[r.k] = r;
    });
    const elections = events.filter((e) => e.k === 'federal_election').map((e) => ({ ...e, t: parseD(e.d) }));
    D = { parties, P, waves, byDate, events, elections, modeChange: meta[0].mode_change, stats, countdown, countdownEl, acc, accSum, late, dist, distEl, meta: meta[0] };
    smoothAll();
  }
  const val = (w, k, key) => { const r = w.v[k]; return r ? r[key] : null; };

  // LOESS: for each poll a straight line through the SMOOTH_K nearest polls of the same party (tricube weights), read off at
  // the poll's date. Fitted per stretch of polls at most SMOOTH_BREAK days apart; the published figures are never changed.
  const SMOOTH_K = 21, SMOOTH_MIN = 8, SMOOTH_BREAK = 120;
  function loess(ts, vs) {
    const n = ts.length, k = Math.min(SMOOTH_K, n);
    return ts.map((t0) => {
      const dist = ts.map((t) => Math.abs(t - t0)), h = [...dist].sort((a, b) => a - b)[k - 1] || 1;
      let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let i = 0; i < n; i++) {
        const u = dist[i] / h;
        if (u >= 1 && dist[i] > 0) continue;
        const wgt = u >= 1 ? 1e-9 : (1 - u ** 3) ** 3, dx = (ts[i] - t0) / 864e5;
        sw += wgt; sx += wgt * dx; sy += wgt * vs[i]; sxx += wgt * dx * dx; sxy += wgt * dx * vs[i];
      }
      const den = sw * sxx - sx * sx;
      return Math.abs(den) < 1e-9 ? sy / sw : (sxx * sy - sx * sxy) / den;
    });
  }
  function smoothAll() {
    D.parties.forEach(({ k }) => ['p', 'm', 'g'].forEach((key) => {
      let run = [];
      const flush = () => {
        if (run.length >= SMOOTH_MIN) loess(run.map((w) => +w.t), run.map((w) => w.v[k][key])).forEach((s, i) => { run[i].v[k]['s' + key] = s; });
        run = [];
      };
      D.waves.forEach((w) => {
        if (!w.v[k] || w.v[k][key] == null) return;
        if (run.length && (w.t - run[run.length - 1].t) / 864e5 > SMOOTH_BREAK) flush();
        run.push(w);
      });
      flush();
    }));
  }

  // the periods offered: the default, the whole series, each electoral period
  function periods() {
    const eps = [...new Set(D.waves.map((w) => w.ep))];
    const label = (ep) => (ep.startsWith('2002') ? '2004–2005' : ep.endsWith('–') ? `Since ${ep.slice(0, 4)}` : ep);
    return [['default', `Since ${d3.timeFormat('%b %Y')(parseD(D.meta.default_from))}`], ['all', 'Since 2004'], ...eps.map((ep) => [ep, label(ep)])];
  }
  function rowsOf(period) {
    if (period === 'default') return D.waves.filter((w) => w.d >= D.meta.default_from);
    if (period === 'all') return D.waves;
    return D.waves.filter((w) => w.ep === period);
  }

  // ---------- the worked example of the introduction (10 December 2026; fixed) ----------
  function drawExample() {
    const w = D.byDate.get(D.meta.example_date);
    if (!w) { $('#example').hidden = true; return; }
    const ks = D.parties.map((p) => p.k).filter((k) => w.v[k] && w.v[k].p != null && w.v[k].m != null);
    $('#example').innerHTML = table([['Party'], ['Voting intention', 1], ['Projection', 1], ['Change in percentage points', 1]],
      ks.map((k) => `<tr><th scope="row">${sw(k)}${esc(D.P[k].n)}</th><td class="num">${pct(w.v[k].m)}</td><td class="num">${pct(w.v[k].p)}</td><td class="num">${pp(w.v[k].g)}</td></tr>`));
    const g = w.v.gruene, a = w.v.afd;
    $('#example-text').innerHTML = g && a && g.g != null && a.g != null
      ? `For Grüne, subtracting ${pct(g.m)} from ${pct(g.p)} gives a gap of <b>${pp(g.g)} percentage points</b>. For the AfD, ${pct(a.p)} minus ${pct(a.m)} gives <b>${pp(a.g)} percentage points</b>. These are two ways of interpreting the same survey. The figures do not show that individual voters switched parties, or how much each factor in the model contributed.`
      : '';
    $('#example-src').textContent = period(w);
  }

  // ---------- the three charts ----------
  const CHARTS = [
    { id: 'proj', key: 'p', gap: false, name: 'Projection' },
    { id: 'mood', key: 'm', gap: false, name: 'Voting intention' },
    { id: 'gap', key: 'g', gap: true, name: 'The gap' },
  ];
  let VIEW = null;   // { rows, listed, shown, yMax, gMax }
  function computeView() {
    const rows = rowsOf(state.period);
    const listed = D.parties.map((p) => p.k).filter((k) => rows.some((w) => w.v[k] && (w.v[k].p != null || w.v[k].m != null)));
    [...state.parties].forEach((k) => { if (!listed.includes(k)) state.parties.delete(k); });
    const shown = state.parties.size ? listed.filter((k) => state.parties.has(k)) : listed;
    let yMax = 0, gMax = 0;
    rows.forEach((w) => listed.forEach((k) => {
      const r = w.v[k];
      if (!r) return;
      yMax = Math.max(yMax, r.p || 0, r.m || 0);
      if (r.g != null) gMax = Math.max(gMax, Math.abs(r.g));
    }));
    VIEW = { rows, listed, shown, yMax: Math.max(10, 5 * Math.ceil((yMax + 0.5) / 5)), gMax: Math.max(5, 5 * Math.ceil(gMax / 5)) };
    if (state.pin && !rows.some((w) => w.d === state.pin)) state.pin = null;
    if (state.cursor && !rows.some((w) => w.d === state.cursor)) state.cursor = null;
  }

  function drawParties() {
    const el = $('#parties');
    el.innerHTML = VIEW.listed.map((k) => `<button type="button" data-k="${k}" aria-pressed="${state.parties.has(k)}">${sw(k)}<span>${esc(D.P[k].n)}</span></button>`).join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (state.parties.has(k)) state.parties.delete(k); else state.parties.add(k);
      drawMain();
    }));
    $('#reset').disabled = state.period === 'default' && !state.parties.size && !state.pin;
  }

  // labels at the right edge: keep their order, push them apart, keep them inside
  function spread(labels, gap, lo, hi) {
    labels.sort((a, b) => a.y - b.y);
    labels.forEach((l, i) => { l.pos = i ? Math.max(l.y, labels[i - 1].pos + gap) : Math.max(lo, l.y); });
    for (let i = labels.length - 1; i >= 0; i--) {
      const max = i === labels.length - 1 ? hi : labels[i + 1].pos - gap;
      if (labels[i].pos > max) labels[i].pos = max;
    }
  }

  // federal elections: a line each and its year above; the labels are 4 characters wide (about 27px at 10.5px), so
  // one that would touch the label before it, or run past the plot, is left out (the line stays)
  function electionMarks(svg, x, elections, top, bottom, left, right) {
    let lastEnd = -Infinity;
    elections.forEach((e) => {
      const cx = x(e.t);
      svg.append('line').attr('class', 'pol-election').attr('x1', cx).attr('x2', cx).attr('y1', top - 6).attr('y2', bottom);
      if (cx - 14 < lastEnd + 8 || cx - 14 < left - 30 || cx + 14 > right + 30) return;
      svg.append('text').attr('class', 'pol-election-label').attr('x', cx).attr('y', top - 10).attr('text-anchor', 'middle').text(e.d.slice(0, 4));
      lastEnd = cx + 14;
    });
  }

  const DRAWN = {};   // chart id -> { el, tip, x, y, m, w, h, cursor }
  function drawChart(c) {
    const el = $('#' + c.id);
    const d0 = DRAWN[c.id] || (DRAWN[c.id] = { tip: tooltip(el) });
    const { rows, listed, shown } = VIEW;
    const w = el.clientWidth, narrow = w < 560;
    const m = { t: 22, r: narrow ? 56 : 138, b: 30, l: narrow ? 34 : 40 };
    const h = Math.round(Math.max(250, Math.min(430, w * 0.6)));
    el.querySelectorAll('svg').forEach((s) => s.remove());
    const svg = d3.select(el).insert('svg', ':first-child').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
      .attr('role', 'application').attr('tabindex', 0)
      .attr('aria-label', `${c.name}, ${day(rows[0].d)} to ${day(rows[rows.length - 1].d)}: line chart, one line per party. Use the left and right arrow keys to move between polls, Escape to let go. The same figures are in the table below the third chart.`);
    const t0 = rows[0].t, t1 = rows[rows.length - 1].t;
    const x = d3.scaleTime().domain(rows.length > 1 ? [t0, t1] : [d3.timeDay.offset(t0, -30), d3.timeDay.offset(t0, 30)]).range([m.l, w - m.r]);
    const y = d3.scaleLinear().domain(c.gap ? [-VIEW.gMax, VIEW.gMax] : [0, VIEW.yMax]).range([h - m.b, m.t]);
    const g = svg.append('g').attr('class', 'grid');
    const ticks = c.gap ? y.ticks(VIEW.gMax > 10 ? 6 : 4) : y.ticks(narrow ? 4 : 6);
    ticks.forEach((v) => {
      g.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('class', c.gap && v === 0 ? 'pol-zero' : null);
      g.append('text').attr('x', m.l - 6).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').attr('class', c.gap && v === 0 ? 'pol-zero-label' : null)
        .text(c.gap ? pp(v) : v + (v === ticks[ticks.length - 1] ? '%' : ''));
    });
    // time axis: years (or months inside one year)
    const span = (t1 - t0) / 31557600000;
    const tk = span > 1.5 ? x.ticks(d3.timeYear.every(Math.max(1, Math.ceil(span * 46 / (w - m.l - m.r))))) : x.ticks(narrow ? 4 : 7);
    const tf = span > 1.5 ? d3.timeFormat('%Y') : d3.timeFormat('%b %Y');
    tk.forEach((t) => {
      g.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', h - m.b).attr('y2', h - m.b + 5);
      g.append('text').attr('x', x(t)).attr('y', h - m.b + 19).attr('text-anchor', 'middle').text(tf(t));
    });
    // federal elections inside the period
    electionMarks(svg, x, D.elections.filter((e) => e.t > t0 && e.t < t1), m.t, h - m.b, m.l, w - m.r);
    // lines: straight segments between consecutive polls that have a figure; a missing figure breaks the line; a figure
    // with none on either side is a dot; the last figure of each party sits on its own date
    const line = d3.line().defined((d) => d.v != null).x((d) => x(d.w.t)).y((d) => y(d.v));
    const smooth = state.lines === 'smooth';
    const trend = d3.line().x((d) => x(d.w.t)).y((d) => y(d.v)).curve(d3.curveMonotoneX);
    const order = [...listed].sort((a, b) => (shown.includes(a) ? 1 : 0) - (shown.includes(b) ? 1 : 0));
    const ends = [];
    order.forEach((k) => {
      const pts = rows.map((wv) => ({ w: wv, v: val(wv, k, c.key) }));
      if (!pts.some((p) => p.v != null)) return;
      const on = shown.includes(k);
      const gg = svg.append('g').attr('class', `pol-series${on ? '' : ' is-dim'}${smooth ? ' is-under' : ''}`).attr('data-k', k);
      gg.append('path').attr('class', `pol-line pol-s-${k}`).attr('d', line(pts));
      const tr = smooth ? rows.map((wv) => ({ w: wv, v: val(wv, k, 's' + c.key) })).filter((q) => q.v != null) : [];
      // the trend: one path per stretch (a new stretch where the party's figures are far apart)
      const parts = [];
      tr.forEach((q, i) => { if (!i || (q.w.t - tr[i - 1].w.t) / 864e5 > SMOOTH_BREAK) parts.push([]); parts[parts.length - 1].push(q); });
      parts.forEach((part) => gg.append('path').attr('class', `pol-line pol-trend pol-s-${k}`).attr('d', trend(part)));
      pts.forEach((p, i) => {
        if (p.v == null) return;
        const alone = (i === 0 || pts[i - 1].v == null) && (i === pts.length - 1 || pts[i + 1].v == null);
        if (alone) gg.append('circle').attr('class', `pol-dot pol-f-${k}`).attr('cx', x(p.w.t)).attr('cy', y(p.v)).attr('r', 2.6);
      });
      const last = [...pts].reverse().find((p) => p.v != null);
      // with the trend on, the label sits at the end of the trend; the figure beside it stays the published one
      const tl = tr.length && tr[tr.length - 1].w === last.w ? tr[tr.length - 1].v : last.v;
      if (on) {
        gg.append('circle').attr('class', `pol-dot pol-end pol-f-${k}`).attr('cx', x(last.w.t)).attr('cy', y(tl)).attr('r', 3);
        ends.push({ k, v: last.v, y: y(tl), x: x(last.w.t), atEnd: last.w === rows[rows.length - 1] });
      }
    });
    // direct labels: at the right edge for series that reach the last poll, beside the last dot for the others
    const edge = ends.filter((e) => e.atEnd);
    spread(edge, 14, m.t + 4, h - m.b - 2);
    const lab = svg.append('g').attr('class', 'pol-labels');
    edge.forEach((e) => {
      const lx = w - m.r + (narrow ? 12 : 22);
      lab.append('path').attr('class', `pol-leader pol-s-${e.k}`).attr('d', `M${e.x + 4},${e.y}L${lx - 6},${e.pos}h4`);
      lab.append('text').attr('x', lx).attr('y', e.pos).attr('dy', '0.32em').text(narrow ? SHORT[e.k] : D.P[e.k].n);
      if (!narrow) lab.append('text').attr('x', w - 1).attr('y', e.pos).attr('dy', '0.32em').attr('text-anchor', 'end').attr('class', 'pol-labels__v').text(c.gap ? pp(e.v) : pct(e.v));
    });
    const placed = [];
    ends.filter((e) => !e.atEnd).sort((a, b) => a.x - b.x).forEach((e) => {
      const tw = SHORT[e.k].length * 6.8, right = e.x + 6 + tw > w - m.r;
      const bx = right ? e.x - 6 - tw : e.x + 6;
      let by = e.y - 7;
      while (placed.some((q) => bx < q.x + q.w + 4 && bx + tw + 4 > q.x && Math.abs(by - q.y) < 13)) by -= 13;
      placed.push({ x: bx, y: by, w: tw });
      lab.append('text').attr('class', 'pol-labels__in').attr('x', bx).attr('y', Math.max(m.t + 8, by)).text(SHORT[e.k]);
    });
    // the poll under the cursor
    const cur = svg.append('g').attr('class', 'pol-cursor').style('display', 'none');
    cur.append('line').attr('y1', m.t - 4).attr('y2', h - m.b);
    const dots = cur.append('g');
    const nearest = (px) => {
      const t = x.invert(px), i = d3.bisector((r) => r.t).center(rows, t);
      return rows[Math.max(0, Math.min(rows.length - 1, i))];
    };
    svg.append('rect').attr('class', 'overlay').attr('x', m.l - 6).attr('y', 0).attr('width', Math.max(0, w - m.l - m.r + 12)).attr('height', h - m.b + 4)
      .on('pointermove', (ev) => {
        if (state.pin || ev.pointerType === 'touch') return;
        state.tipIn = c.id; state.tipY = d3.pointer(ev, el)[1];
        setCursor(nearest(d3.pointer(ev)[0]).d);
      })
      .on('pointerleave', () => { if (!state.pin) setCursor(null); })
      .on('click', (ev) => {
        const d = nearest(d3.pointer(ev)[0]).d;
        state.tipIn = c.id; state.tipY = d3.pointer(ev, el)[1];
        setPin(state.pin === d ? null : d);
      });
    svg.on('keydown', (ev) => {
      const at = state.pin || state.cursor || rows[rows.length - 1].d;
      let i = rows.findIndex((r) => r.d === at);
      if (ev.key === 'ArrowLeft') i -= 1;
      else if (ev.key === 'ArrowRight') i += state.pin || state.cursor ? 1 : 0;
      else if (ev.key === 'Home') i = 0;
      else if (ev.key === 'End') i = rows.length - 1;
      else return;
      ev.preventDefault();
      state.tipIn = c.id; state.tipY = m.t + 30;
      setPin(rows[Math.max(0, Math.min(rows.length - 1, i))].d);
    });
    Object.assign(d0, { el, x, y, m, w, h, cur, dots, key: c.key, gap: c.gap });
  }

  function readout(w) {
    const ks = VIEW.shown.filter((k) => w.v[k] && (w.v[k].p != null || w.v[k].m != null));
    const fw = w.f0 && w.f1 ? `, interviews ${periodS(w)}` : ' · survey period not in FGW’s archive';
    const rows = ks.map((k) => {
      const r = w.v[k];
      return `<tr><th scope="row">${sw(k)}${esc(SHORT[k])}</th><td>${pct(r.p)}</td><td>${pct(r.m)}</td><td>${pp(r.g)}</td></tr>`;
    }).join('');
    return `<p class="tt__meta">${day(w.d)}${w.n ? ` · ${num(w.n)} people` : ''}${fw}</p>` +
      `<table class="tt__tab pol-tt"><thead><tr><th></th><th>Projection</th><th>Voting intention</th><th>Gap</th></tr></thead><tbody>${rows}</tbody></table>` +
      (w.st === 'projection_only' ? '<p class="tt__note">No voting intention was published with this poll.</p>' : '') +
      (w.st === 'verified_date' ? `<p class="tt__note">FGW&rsquo;s file dates this voting intention ${dayS(w.md)}; FGW&rsquo;s release confirms the survey.</p>` : '') +
      (w.am ? `<p class="tt__note">The ${w.am === 'mood' ? 'voting intention' : 'projection'} is missing in FGW&rsquo;s file and comes from FGW&rsquo;s release of that day.</p>` : '');
  }
  function spoken(w) {
    const ks = VIEW.shown.filter((k) => w.v[k] && (w.v[k].p != null || w.v[k].m != null)).slice(0, 10);
    return `${day(w.d)}. ` + ks.map((k) => {
      const r = w.v[k];
      return `${D.P[k].n}: projection ${pct(r.p)}, voting intention ${r.m == null ? 'not published' : pct(r.m)}${r.g == null ? '' : `, gap ${pp(r.g)}`}`;
    }).join('; ') + '.';
  }
  function showCursor() {
    const d = state.pin || state.cursor;
    const w = d ? D.byDate.get(d) : null;
    CHARTS.forEach((c) => {
      const dr = DRAWN[c.id];
      if (!dr || !dr.cur) return;
      if (!w) { dr.cur.style('display', 'none'); dr.tip.hide(); return; }
      const cx = dr.x(w.t);
      dr.cur.style('display', null).classed('is-pinned', !!state.pin);
      dr.cur.select('line').attr('x1', cx).attr('x2', cx);
      dr.dots.selectAll('circle').remove();
      VIEW.shown.forEach((k) => {
        const v = val(w, k, dr.key);
        if (v != null) dr.dots.append('circle').attr('class', `pol-f-${k}`).attr('cx', cx).attr('cy', dr.y(v)).attr('r', 4);
      });
      if (state.tipIn === c.id) dr.tip.show(readout(w), cx, Math.max(dr.m.t + 40, state.tipY || 0)); else dr.tip.hide();
    });
    const pinned = $('#pinned');
    pinned.hidden = !state.pin;
    if (state.pin) pinned.textContent = `Kept: the poll of ${day(state.pin)}. Arrow keys move to the poll before or after; Escape, or a click on the same poll, lets go.`;
    $('#live').textContent = w && state.pin ? spoken(w) : '';
    $('#reset').disabled = state.period === 'default' && !state.parties.size && !state.pin;
  }
  function setCursor(d) { if (state.cursor === d) return; state.cursor = d; showCursor(); }
  function setPin(d) { state.pin = d; state.cursor = d; showCursor(); }

  // the headline of each chart, from the polls and parties shown
  function leader(w, key, ks) {
    const r = ks.filter((k) => val(w, k, key) != null).map((k) => ({ k, v: val(w, k, key) })).sort((a, b) => b.v - a.v);
    if (!r.length) return '';
    if (r.length === 1) return `${cap(THE[r[0].k])} stood at ${pct(r[0].v)}`;
    if (r[0].v === r[1].v) return `${cap(THE[r[0].k])} and ${THE[r[1].k]} were level on ${pct(r[0].v)}`;
    return `${cap(THE[r[0].k])} led with ${pct(r[0].v)}, ahead of ${THE[r[1].k]} with ${pct(r[1].v)}`;
  }
  function drawTexts() {
    const { rows, shown } = VIEW;
    const first = rows[0], last = rows[rows.length - 1];
    const range = `${CITE}, surveys from ${day(first.f0 || first.d)} to ${day(last.f1 || last.d)}`;
    const withMood = rows.filter((w) => w.st !== 'projection_only');
    $('#proj-text').textContent = `In the projection of ${day(last.d)}: ${leader(last, 'p', shown).replace(/^The /, 'the ')}.`;
    $('#proj-note').textContent = `${range} · ${num(rows.length)} ${rows.length === 1 ? 'projection' : 'projections'}`;
    const lm = withMood[withMood.length - 1];
    $('#mood-text').textContent = lm ? `On voting intention, ${day(lm.d)}: ${leader(lm, 'm', shown).replace(/^The /, 'the ')}.` : 'No voting intention was published in this period.';
    const gaps = rows.length - withMood.length;
    $('#mood-note').textContent = `${range} · ${num(withMood.length)} ${withMood.length === 1 ? 'poll' : 'polls'} with voting intention` +
      (gaps ? ` · ${gaps} without (${andList(rows.filter((w) => w.st === 'projection_only').map((w) => dayS(w.d)))}): the lines break there` : '');
    // the gap: the party with the highest and the party with the lowest mean gap among those shown
    const st = shown.map((k) => {
      const g = rows.map((w) => val(w, k, 'g')).filter((v) => v != null);
      return { k, n: g.length, up: g.filter((v) => v > 0).length, down: g.filter((v) => v < 0).length, eq: g.filter((v) => v === 0).length, mean: d3.mean(g) };
    }).filter((s) => s.n);
    let pairs = 0;
    rows.forEach((w) => shown.forEach((k) => { if (val(w, k, 'g') != null) pairs += 1; }));
    const hi = st.filter((s) => s.mean > 0).sort((a, b) => b.mean - a.mean)[0];
    const lo = st.filter((s) => s.mean < 0).sort((a, b) => a.mean - b.mean)[0];
    const say = (s, dir) => `the projection for ${THE[s.k]} was ${dir} than ${ITS(s.k)} voting intention in ${times(dir === 'higher' ? s.up : s.down, s.n)}, by ${abs1(Math.abs(s.mean))} points on average`;
    const parts = [hi && say(hi, 'higher'), lo && say(lo, 'lower')].filter(Boolean);
    $('#gap-text').textContent = parts.length ? `From ${range}, ${parts.join('; ')}.` : (st.length ? `From ${range}, the two figures were the same on average.` : 'No poll in this period has both figures for the parties chosen.');
    $('#gap-note').textContent = `${range} · ${num(withMood.length)} ${withMood.length === 1 ? 'poll' : 'polls'} with both figures · ${num(pairs)} party-level pairs`;
  }

  // the table and the download follow the same filters
  function tableRows() {
    const out = [];
    VIEW.rows.forEach((w) => VIEW.shown.forEach((k) => { if (w.v[k]) out.push([w, k, w.v[k]]); }));
    return out;
  }
  function drawTable() {
    if (!$('#table-details').open) { $('#table').innerHTML = ''; return; }
    $('#table').innerHTML = table([['Published'], ['Interviews'], ['Party'], ['Projection', 1], ['Voting intention', 1], ['Gap, points', 1]],
      tableRows().reverse().map(([w, k, r]) => `<tr><td class="date">${dayS(w.d)}</td><td class="date">${periodS(w) || '–'}</td><td>${esc(D.P[k].n)}</td><td class="num"${r.p == null ? ` title="${MISSING[r.px] || ''}"` : ''}>${pct(r.p)}</td><td class="num"${r.m == null ? ` title="${MISSING[r.mx] || ''}"` : ''}>${pct(r.m)}</td><td class="num">${pp(r.g)}</td></tr>`));
  }
  function csvText() {
    const q = (s) => (s == null ? '' : /[",\n]/.test(String(s)) ? '"' + String(s).replace(/"/g, '""') + '"' : String(s));
    const head = ['source', 'published_at', 'survey_from', 'survey_to', 'respondents', 'party', 'projection_pct', 'voting_intention_pct', 'gap_pp', 'projection_missing', 'voting_intention_missing', 'pairing', 'fgw_release'];
    const lines = tableRows().map(([w, k, r]) => [CITE, w.d, w.f0, w.f1, w.n, D.P[k].n, r.p, r.m, r.g, r.px, r.mx, w.st, w.ru].map(q).join(','));
    return [head.join(','), ...lines].join('\r\n') + '\r\n';
  }
  function drawDownload() {
    const n = tableRows().length;
    $('#csv-note').textContent = `${num(n)} rows: ${VIEW.shown.length === VIEW.listed.length ? 'every party listed' : andList(VIEW.shown.map((k) => D.P[k].n))}, ${dayS(VIEW.rows[0].d)} to ${dayS(VIEW.rows[VIEW.rows.length - 1].d)}. Source: ${CITE}; every row carries the survey period of its poll.`;
  }

  function drawMain() {
    computeView();
    drawParties();
    CHARTS.forEach(drawChart);
    drawTexts();
    drawTable();
    drawDownload();
    showCursor();
  }

  // ---------- A: how often and by how much ----------
  function drawOften() {
    const rows = D.stats.filter((s) => s.g === state.oftenScope && s.w === state.oftenWeight);
    const unit = state.oftenWeight === 'poll' ? 'polls' : 'months';
    const bar = (s) => {
      const w = (n) => (100 * n / s.n).toFixed(2) + '%';
      return `<div class="pol-bar" role="img" aria-label="lower ${s.down}, equal ${s.eq}, higher ${s.up}">` +
        `<i class="pol-bar__lo pol-b-${s.k}" style="width:${w(s.down)}"></i><i class="pol-bar__eq" style="width:${w(s.eq)}"></i><i class="pol-bar__hi pol-b-${s.k}" style="width:${w(s.up)}"></i></div>`;
    };
    $('#often-key').innerHTML = `<span><i class="pol-keybox pol-keybox--lo"></i>projection lower</span><span><i class="pol-keybox pol-keybox--eq"></i>the same</span><span><i class="pol-keybox pol-keybox--hi"></i>projection higher</span>`;
    $('#often').innerHTML = table([['Party'], [cap(unit), 1], ['Lower', 1], ['Same', 1], ['Higher', 1], ['Share'], ['Mean', 1], ['Median', 1], ['Size', 1]],
      rows.map((s) => `<tr><th scope="row">${sw(s.k)}${esc(D.P[s.k].n)}</th><td class="num">${num(s.n)}</td><td class="num">${num(s.down)}</td><td class="num">${num(s.eq)}</td><td class="num">${num(s.up)}</td><td class="pol-barcell">${bar(s)}</td><td class="num">${pp(s.mean, 2)}</td><td class="num">${pp(s.med, 1)}</td><td class="num">${s.mabs.toFixed(2)}</td></tr>`));
    const main = rows.filter((s) => s.n >= 20);
    const hi = [...main].sort((a, b) => b.mean - a.mean)[0], lo = [...main].sort((a, b) => a.mean - b.mean)[0];
    const big = [...main].sort((a, b) => b.mabs - a.mabs)[0], small = [...main].sort((a, b) => a.mabs - b.mabs)[0];
    const waves = rows.length ? rows[0].waves : 0;
    const d0 = d3.min(rows, (s) => s.d0), d1 = d3.max(rows, (s) => s.d1);
    const of = (s, n) => `${num(n)} of ${num(s.n)} ${unit}`;
    $('#often-text').textContent = hi && lo
      ? `${day(d0)} to ${day(d1)}, ${num(waves)} polls with both figures${state.oftenWeight === 'month' ? ', each calendar month counted once' : ''}. The projection was higher for ${THE[hi.k]} in ${of(hi, hi.up)} (mean gap ${pp(hi.mean, 1)} points) and lower for ${THE[lo.k]} in ${of(lo, lo.down)} (mean gap ${pp(lo.mean, 1)}). The gap was largest for ${THE[big.k]}, ${big.mabs.toFixed(1)} points on average, and smallest for ${THE[small.k]}, ${small.mabs.toFixed(1)}. Parties with fewer than 20 ${unit} are in the table only.`
      : '';
  }

  // ---------- B: since 2004 ----------
  function drawSince() {
    const k = state.sinceParty, el = $('#since');
    const tip = el._tip || (el._tip = tooltip(el));
    const pts = D.waves.map((w) => ({ w, v: val(w, k, 'g') })).filter((p) => p.v != null);
    const years = D.stats.filter((s) => s.g === 'year' && s.w === 'poll' && s.k === k);
    const w = el.clientWidth, narrow = w < 560, h = Math.round(Math.max(260, Math.min(400, w * 0.56)));
    const m = { t: 24, r: 10, b: 30, l: narrow ? 34 : 40 };
    el.querySelectorAll('svg').forEach((s) => s.remove());
    const svg = d3.select(el).insert('svg', ':first-child').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
      .attr('aria-label', `The gap between projection and voting intention for ${D.P[k].n}, poll by poll and year by year since 2004. The figures are in the table below.`);
    const x = d3.scaleTime().domain([parseD('2004-01-01'), d3.timeMonth.offset(D.waves[D.waves.length - 1].t, 1)]).range([m.l, w - m.r]);
    const all = D.waves.flatMap((wv) => NEAR_PARTIES.map((p) => val(wv, p, 'g'))).filter((v) => v != null);
    const lim = Math.max(5, 2 * Math.ceil(d3.max(all, Math.abs) / 2));
    const y = d3.scaleLinear().domain([-lim, lim]).range([h - m.b, m.t]);
    const g = svg.append('g').attr('class', 'grid');
    y.ticks(6).forEach((v) => {
      g.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('class', v === 0 ? 'pol-zero' : null);
      g.append('text').attr('x', m.l - 6).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').attr('class', v === 0 ? 'pol-zero-label' : null).text(pp(v));
    });
    x.ticks(d3.timeYear.every(narrow ? 4 : 2)).forEach((t) => {
      g.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', h - m.b).attr('y2', h - m.b + 5);
      g.append('text').attr('x', x(t)).attr('y', h - m.b + 19).attr('text-anchor', 'middle').text(d3.timeFormat('%Y')(t));
    });
    electionMarks(svg, x, D.elections.filter((e) => e.t > x.domain()[0]), m.t, h - m.b, m.l, w - m.r);
    const mc = parseD(D.modeChange);
    svg.append('line').attr('class', 'pol-mode').attr('x1', x(mc)).attr('x2', x(mc)).attr('y1', m.t + 8).attr('y2', h - m.b);
    ['online', 'added'].forEach((word, i) => svg.append('text').attr('class', 'pol-election-label pol-halo').attr('x', x(mc) - 4).attr('y', h - m.b - 18 + 12 * i).attr('text-anchor', 'end').text(word));
    years.forEach((s) => {
      const a = x(parseD(s.gk + '-01-01')), b = Math.min(w - m.r, x(parseD((+s.gk + 1) + '-01-01')));
      svg.append('rect').attr('class', `pol-band pol-f-${k}`).attr('x', a + 1).attr('width', Math.max(1, b - a - 2)).attr('y', y(s.q3)).attr('height', Math.max(1.5, y(s.q1) - y(s.q3)));
    });
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('class', `pol-obs pol-f-${k}`).attr('r', narrow ? 1.5 : 1.9).attr('cx', (p) => x(p.w.t)).attr('cy', (p) => y(p.v));
    if (state.lines === 'smooth') {
      const tr = D.waves.map((wv) => ({ w: wv, v: val(wv, k, 'sg') })).filter((q) => q.v != null), parts = [];
      tr.forEach((q, i) => { if (!i || (q.w.t - tr[i - 1].w.t) / 864e5 > SMOOTH_BREAK) parts.push([]); parts[parts.length - 1].push(q); });
      const trend = d3.line().x((d) => x(d.w.t)).y((d) => y(d.v)).curve(d3.curveMonotoneX);
      parts.forEach((part) => { svg.append('path').attr('class', 'pol-line pol-trend-halo').attr('d', trend(part)); svg.append('path').attr('class', `pol-line pol-trend pol-s-${k}`).attr('d', trend(part)); });
    }
    else years.forEach((s) => {
      const a = x(parseD(s.gk + '-01-01')), b = Math.min(w - m.r, x(parseD((+s.gk + 1) + '-01-01')));
      svg.append('line').attr('class', 'pol-median').attr('x1', a + 1).attr('x2', b - 1).attr('y1', y(s.med)).attr('y2', y(s.med));
    });
    const focus = svg.append('line').attr('class', 'pol-focus').attr('y1', m.t).attr('y2', h - m.b).style('display', 'none');
    svg.append('rect').attr('class', 'overlay').attr('x', m.l).attr('y', 0).attr('width', w - m.l - m.r).attr('height', h - m.b)
      .on('pointermove click', (ev) => {
        const yr = String(x.invert(d3.pointer(ev)[0]).getFullYear()), s = years.find((r) => r.gk === yr);
        if (!s) { tip.hide(); focus.style('display', 'none'); return; }
        const fx = x(parseD(yr + '-07-01'));
        focus.style('display', null).attr('x1', fx).attr('x2', fx);
        const [px, py] = d3.pointer(ev, el);
        tip.show(`<p class="tt__meta">${yr} · ${esc(D.P[k].n)}</p><dl class="tt__rows"><div><dt>Median gap</dt><dd>${pp(s.med, 1)}</dd></div><div><dt>Middle half</dt><dd>${pp(s.q1, 1)} to ${pp(s.q3, 1)}</dd></div><div><dt>Mean gap</dt><dd>${pp(s.mean, 2)}</dd></div><div><dt>Polls with both figures</dt><dd>${s.n} of ${s.waves}</dd></div></dl>`, px, py);
      })
      .on('pointerleave', () => { tip.hide(); focus.style('display', 'none'); });

    // the text: first and latest full electoral period, and 24 months either side of the change of survey mode
    const per = D.stats.filter((s) => s.g === 'period' && s.w === 'poll' && s.k === k);
    const win = D.stats.filter((s) => s.g === 'mode_window' && s.w === 'poll' && s.k === k);
    const before = win.find((s) => s.gk === 'telephone'), after = win.find((s) => s.gk === 'telephone_online');
    const pl = (ep) => (ep.startsWith('2002') ? 'January 2004 to September 2005' : ep.endsWith('–') ? `since the ${ep.slice(0, 4)} election` : ep);
    const a = per[0], z = per[per.length - 1];
    let text = pts.length ? `${D.P[k].n}: ${num(pts.length)} polls with both figures, ${day(pts[0].w.d)} to ${day(pts[pts.length - 1].w.d)}.` : '';
    if (a && z && a !== z) text += ` The median gap was ${pp(a.med, 1)} ${points(a.med)} in ${pl(a.gk)} (${a.n} polls) and ${pp(z.med, 1)} ${pl(z.gk)} (${z.n} polls).`;
    if (before && after) text += ` In the 24 months before FGW added online interviews, the mean gap was ${pp(before.mean, 1)} (${before.n} polls); in the 24 months after, ${pp(after.mean, 1)} (${after.n} polls).`;
    $('#since-text').textContent = text;
    const listedAll = years.every((s) => s.n === s.waves);
    $('#since-note').textContent = (listedAll ? '' : `Years without a band or with few dots: ${D.P[k].n} had no figure of its own in one or both measures. `) +
      'A difference before and after January 2024 is not by itself an effect of the survey mode: the parties’ standing changed over the same months.';
    const rowOf = (s, name) => `<tr><th scope="row">${name}</th><td class="num">${s.n}</td><td class="num">${s.waves}</td><td class="num">${pp(s.med, 1)}</td><td class="num">${pp(s.q1, 1)} to ${pp(s.q3, 1)}</td><td class="num">${pp(s.mean, 2)}</td><td class="num">${s.mabs.toFixed(2)}</td><td class="date">${dayS(s.d0)} to ${dayS(s.d1)}</td></tr>`;
    const modes = D.stats.filter((s) => s.g === 'mode' && s.w === 'poll' && s.k === k);
    const mname = { telephone: 'telephone', telephone_online: 'telephone and online' };
    $('#since-table').innerHTML = table([[esc(D.P[k].n)], ['Polls with both figures', 1], ['Polls in the period', 1], ['Median gap', 1], ['Middle half', 1], ['Mean gap', 1], ['Mean size', 1], ['Polls counted']],
      [...per.map((s) => rowOf(s, 'Electoral period ' + (s.gk.startsWith('2002') ? '2002–2005 (from January 2004)' : s.gk))),
        ...modes.map((s) => rowOf(s, 'All polls by ' + mname[s.gk])),
        ...win.map((s) => rowOf(s, `24 months ${s.gk === 'telephone' ? 'before' : 'from'} ${dayS(D.modeChange)}, by ${mname[s.gk]}`))]);
  }

  // ---------- C: as election day approaches ----------
  const NEAR_PARTIES = ['cdu_csu', 'spd', 'gruene', 'fdp', 'linke', 'afd'];
  const BUCKETS = [6, 5, 4, 3, 2, 1];   // from far to near
  const DAYS = { 6: 'more than 365', 5: '181–365', 4: '91–180', 3: '31–90', 2: '15–30', 1: '1–14' };
  const BUCKET_SHORT = { 6: '>365', 5: '181–365', 4: '91–180', 3: '31–90', 2: '15–30', 1: '1–14' };
  function drawNear() {
    const el = $('#near'), key = state.nearMeasure === 'size' ? 'mabs' : 'mean';
    const tip = el._tip || (el._tip = tooltip(el));
    const sum = D.countdown.filter((r) => r.v === state.nearVariant);
    const early = new Set(D.elections.filter((e) => /\(early\)/.test(e.e)).map((e) => +e.d.slice(0, 4)));
    const elOf = (k) => {
      let rows = D.countdownEl.filter((r) => r.k === k);
      if (state.nearVariant === 'no_early') rows = rows.filter((r) => !early.has(r.y));
      if (state.nearVariant === 'same_cycles') { const n = d3.rollup(rows, (v) => v.length, (r) => r.y); rows = rows.filter((r) => n.get(r.y) === 6); }
      return d3.group(rows, (r) => r.y);
    };
    const allv = NEAR_PARTIES.flatMap((k) => [...elOf(k).values()].flat().map((r) => r[key]));
    const lo = key === 'mabs' ? 0 : Math.floor(Math.min(0, d3.min(allv))), hi = Math.ceil(Math.max(key === 'mabs' ? 1 : 0, d3.max(allv)));
    el.querySelectorAll('.pol-panel').forEach((n) => n.remove());
    NEAR_PARTIES.forEach((k) => {
      const box = document.createElement('div');
      box.className = 'pol-panel';
      box.innerHTML = `<p class="pol-panel__title">${sw(k)}${esc(D.P[k].n)}</p>`;
      el.insertBefore(box, tip.el);
      const w = box.clientWidth, h = 170, m = { t: 8, r: 8, b: 34, l: 30 };
      const svg = d3.select(box).append('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
        .attr('aria-label', `${D.P[k].n}: ${key === 'mabs' ? 'mean size of the gap' : 'mean gap'} by days to the election, from more than a year before to the last two weeks. The figures are in the table below.`);
      const x = d3.scalePoint().domain(BUCKETS).range([m.l + 8, w - m.r - 8]);
      const y = d3.scaleLinear().domain([lo, hi]).range([h - m.b, m.t]);
      const g = svg.append('g').attr('class', 'grid');
      y.ticks(4).forEach((v) => {
        g.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('class', v === 0 ? 'pol-zero' : null);
        g.append('text').attr('x', m.l - 5).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').text(key === 'mabs' ? v : pp(v));
      });
      BUCKETS.forEach((b, i) => {
        if (w < 340 && ![0, 3, 5].includes(i)) return;
        g.append('text').attr('class', 'pol-tick').attr('x', x(b)).attr('y', h - m.b + 14).attr('text-anchor', 'middle').text(BUCKET_SHORT[b]);
      });
      g.append('text').attr('class', 'pol-tick').attr('x', m.l).attr('y', h - 3).text('days to the election');
      const line = d3.line().x((r) => x(r.b)).y((r) => y(r[key]));
      elOf(k).forEach((rows) => {
        svg.append('path').attr('class', `pol-line pol-thin pol-s-${k}`).attr('d', line([...rows].sort((a, b) => b.b - a.b)));
      });
      const mine = sum.filter((r) => r.k === k && r.e > 0).sort((a, b) => b.b - a.b);
      svg.append('path').attr('class', `pol-line pol-s-${k}`).attr('d', line(mine));
      const full = d3.max(mine, (r) => r.e);
      svg.append('g').selectAll('circle').data(mine).join('circle').attr('class', (r) => `pol-node pol-f-${k}${r.e < full ? ' is-part' : ''}`).attr('cx', (r) => x(r.b)).attr('cy', (r) => y(r[key])).attr('r', 3.6);
      svg.append('rect').attr('class', 'overlay').attr('x', 0).attr('y', 0).attr('width', w).attr('height', h)
        .on('pointermove click', (ev) => {
          const px = d3.pointer(ev)[0], b = BUCKETS.reduce((a, c) => (Math.abs(x(c) - px) < Math.abs(x(a) - px) ? c : a));
          const r = sum.find((s) => s.k === k && s.b === b);
          const [gx, gy] = d3.pointer(ev, el);
          tip.show(`<p class="tt__meta">${esc(D.P[k].n)} · ${r.l} days before an election</p>` + (r.e
            ? `<dl class="tt__rows"><div><dt>Mean size of the gap</dt><dd>${r.mabs.toFixed(2)}</dd></div><div><dt>Mean gap</dt><dd>${pp(r.mean, 2)}</dd></div><div><dt>Elections</dt><dd>${r.e}</dd></div><div><dt>Polls</dt><dd>${r.n}</dd></div></dl><p class="tt__note">Elections: ${r.ys.replace(/ /g, ', ')}</p>`
            : '<p class="tt__note">No poll with both figures in this interval.</p>'), gx, gy);
        })
        .on('pointerleave', () => tip.hide());
    });
    // the text: from more than a year before to the last two weeks, per party
    const first = (k) => sum.find((r) => r.k === k && r.b === 6), lastB = (k) => sum.find((r) => r.k === k && r.b === 1);
    const cmp = NEAR_PARTIES.map((k) => ({ k, a: first(k), z: lastB(k) })).filter((c) => c.a && c.z && c.a.e && c.z.e);
    const narrower = cmp.filter((c) => c.z.mabs < c.a.mabs - 0.05), wider = cmp.filter((c) => c.z.mabs > c.a.mabs + 0.05);
    const vname = { all: 'all elections', same_cycles: 'only elections with polls in all six intervals', no_early: 'without the early elections of 2005 and 2025' }[state.nearVariant];
    const list = (cs) => andList(cs.map((c) => `${THE[c.k]} (${c.a.mabs.toFixed(1)} to ${c.z.mabs.toFixed(1)})`));
    $('#near-text').textContent = `No general narrowing (${vname}). Comparing polls more than a year before an election with those of the last two weeks, the gap was smaller at the end for ${narrower.length ? list(narrower) : 'no party'} and larger for ${wider.length ? list(wider) : 'no party'}, in points. The last interval holds one poll per election.`;
    $('#near-table').innerHTML = table([['Party'], ['Days to the election'], ['Elections', 1], ['Which'], ['Polls', 1], ['Mean size of the gap', 1], ['Mean gap', 1]],
      sum.filter((r) => NEAR_PARTIES.includes(r.k) || r.e > 0).sort((a, b) => D.P[a.k].o - D.P[b.k].o || b.b - a.b)
        .map((r) => `<tr><th scope="row">${esc(D.P[r.k].n)}</th><td>${r.l}</td><td class="num">${r.e}</td><td>${r.e ? r.ys.replace(/ /g, ', ') : 'no poll with both figures'}</td><td class="num">${r.n}</td><td class="num">${r.e ? r.mabs.toFixed(2) : '–'}</td><td class="num">${r.e ? pp(r.mean, 2) : '–'}</td></tr>`));
  }

  // ---------- D: closer to the result ----------
  function drawResult() {
    const el = $('#result'), main = state.resultVersion === 'main';
    const tip = el._tip || (el._tip = tooltip(el));
    const pick = (r) => (main ? r.main : r.v !== 'original');
    const rows = D.accSum.filter((r) => r.s === state.resultSet && r.y > 0 && pick(r)).sort((a, b) => a.y - b.y);
    const all = D.accSum.find((r) => r.s === state.resultSet && r.y === 0 && r.v === (main ? 'main' : 'with_revised'));
    const w = el.clientWidth, narrow = w < 560, rh = 40, m = { t: 26, r: narrow ? 12 : 150, b: 8, l: 44 };
    const h = m.t + rh * (rows.length + 1) + m.b;
    el.querySelectorAll('svg').forEach((s) => s.remove());
    const svg = d3.select(el).insert('svg', ':first-child').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
      .attr('aria-label', 'Mean distance from the election result, in percentage points, of voting intention and of the projection, for each federal election since 2005. The figures are in the table below.');
    const x = d3.scaleLinear().domain([0, Math.ceil(d3.max(rows, (r) => Math.max(r.me, r.pe)) + 0.2)]).range([m.l, w - m.r]);
    const g = svg.append('g').attr('class', 'grid');
    x.ticks(narrow ? 4 : 6).forEach((v) => {
      g.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t).attr('y2', h - m.b);
      g.append('text').attr('x', x(v)).attr('y', m.t - 8).attr('text-anchor', 'middle').text(v);
    });
    const draw = (r, i, label) => {
      const cy = m.t + rh * i + rh / 2;
      const gg = svg.append('g').attr('class', 'pol-rrow' + (r.y === 0 ? ' is-all' : ''));
      gg.append('text').attr('class', 'pol-rrow__y').attr('x', 0).attr('y', cy).attr('dy', '0.32em').text(label);
      gg.append('line').attr('class', 'pol-rrow__link').attr('x1', x(r.pe)).attr('x2', x(r.me)).attr('y1', cy).attr('y2', cy);
      gg.append('circle').attr('class', 'pol-rrow__m').attr('cx', x(r.me)).attr('cy', cy).attr('r', 6);
      gg.append('circle').attr('class', 'pol-rrow__p').attr('cx', x(r.pe)).attr('cy', cy).attr('r', 6);
      if (!narrow) gg.append('text').attr('class', 'pol-rrow__t').attr('x', w - m.r + 12).attr('y', cy).attr('dy', '0.32em')
        .text(r.gain > 0 ? `projection ${r.gain.toFixed(1)} closer` : r.gain < 0 ? `voting int. ${Math.abs(r.gain).toFixed(1)} closer` : 'the same');
      gg.append('rect').attr('class', 'overlay').attr('x', 0).attr('y', cy - rh / 2).attr('width', w).attr('height', rh)
        .on('pointermove click', (ev) => {
          const [px, py] = d3.pointer(ev, el);
          tip.show(`<p class="tt__meta">${r.y ? `Federal election ${r.y} · poll published ${r.days} days before` : `${r.el} elections, each counted once`}</p>` +
            `<dl class="tt__rows"><div><dt>Voting intention, mean distance</dt><dd>${r.me.toFixed(2)}</dd></div><div><dt>Projection, mean distance</dt><dd>${r.pe.toFixed(2)}</dd></div><div><dt>Difference</dt><dd>${pp(r.gain, 2)}</dd></div><div><dt>Parties compared</dt><dd>${r.y ? r.n : r.n + ' in all'}</dd></div><div><dt>Projection closer</dt><dd>${r.pc}</dd></div><div><dt>Voting intention closer</dt><dd>${r.mc}</dd></div><div><dt>Equally close</dt><dd>${r.eq}</dd></div></dl>`, px, py);
        })
        .on('pointerleave', () => tip.hide());
    };
    rows.forEach((r, i) => draw(r, i, String(r.y)));
    if (all) {
      svg.append('line').attr('class', 'pol-rrow__rule').attr('x1', 0).attr('x2', w - m.r).attr('y1', m.t + rh * rows.length).attr('y2', m.t + rh * rows.length);
      draw(all, rows.length, 'All');
    }
    $('#result-key').innerHTML = '<span><i class="pol-keydot pol-keydot--m"></i>voting intention</span><span><i class="pol-keydot pol-keydot--p"></i>projection</span><span>mean distance from the result, in percentage points</span>';
    const days = [...new Set(rows.map((r) => r.days))];
    const setName = state.resultSet === 'consistent' ? `the same ${rows[0] ? rows[0].ks.split(' ').length : ''} parties in every election (${rows[0] ? andList(rows[0].ks.split(' ').map((k) => D.P[k].n)) : ''})` : 'every party with both figures and an official result';
    $('#result-text').textContent = all
      ? `In ${all.elp === all.el ? `all ${all.el}` : `${all.elp} of ${all.el}`} elections from ${rows[0].y} to ${rows[rows.length - 1].y}, the projection was closer to the result on average than voting intention. Counting each election once, voting intention was ${all.me.toFixed(1)} points from the result and the projection ${all.pe.toFixed(1)}. Party by party, the projection was closer ${all.pc} times, voting intention ${all.mc} times, and ${all.eq} times they were equally close.`
      : '';
    $('#result-note').textContent = `Compared: ${setName}. Each poll was published ${days.length === 1 ? `${days[0]} days` : `${d3.min(days)} to ${d3.max(days)} days`} before election day, and people may change their minds in between. Six elections describe what happened; they do not prove a rule. ` +
      (main ? '2021: the final result as declared in 2021.' : '2021: the result after the partial rerun in Berlin of February 2024.');
    const acc = D.acc.filter(pick);
    $('#result-table').innerHTML = table([['Election'], ['Party'], ['Voting intention', 1], ['Projection', 1], ['Result', 1], ['Voting intention, distance', 1], ['Projection, distance', 1], ['Closer']],
      acc.map((r) => `<tr><td class="date">${r.y}</td><th scope="row">${esc(D.P[r.k].n)}</th><td class="num">${pct(r.m)}</td><td class="num">${pct(r.p)}</td><td class="num">${r.r == null ? '–' : r.r.toFixed(2) + '%'}</td>` +
        (r.ok ? `<td class="num">${r.me.toFixed(2)}</td><td class="num">${r.pe.toFixed(2)}</td><td>${r.gain > 0 ? `projection, by ${r.gain.toFixed(2)}` : r.gain < 0 ? `voting intention, by ${Math.abs(r.gain).toFixed(2)}` : 'the same'}${r.oth ? ' (kept apart)' : ''}</td>`
          : `<td class="num">–</td><td class="num">–</td><td>not compared: ${esc(r.why || '')}</td>`) + '</tr>'));
    const late = D.late.filter(pick);
    $('#late-table').innerHTML = table([['Election'], ['Published'], ['Days before', 1], ['Party'], ['Projection', 1], ['Result', 1], ['Distance', 1]],
      late.map((r) => `<tr><td class="date">${r.y}</td><td class="date">${dayS(r.d)}</td><td class="num">${r.days}</td><th scope="row">${esc(D.P[r.k].n)}</th><td class="num">${pct(r.p)}</td><td class="num">${r.r == null ? '–' : r.r.toFixed(2) + '%'}</td><td class="num">${r.pe == null ? '–' : r.pe.toFixed(2)}</td></tr>`));
  }

  // ---------- E: towards the result ----------
  // All parties: the mean distance from the result. One party: the figure minus the result, with its sign.
  function drawConv() {
    const el = $('#conv'), k = state.convParty, allP = k === 'all', mk = allP ? 'md' : 'me', pk = allP ? 'pd' : 'pe';
    const tip = el._tip || (el._tip = tooltip(el));
    const sum = D.dist.filter((r) => r.v === state.convVariant && r.k === k);
    let per = D.distEl.filter((r) => r.k === k);
    if (state.convVariant === 'same_cycles') { const n = d3.rollup(per, (v) => v.length, (r) => r.y); per = per.filter((r) => n.get(r.y) === 6); }
    const byY = d3.group(per, (r) => r.y), years = [...byY.keys()].sort();
    const vals = [...per, ...sum.filter((r) => r.e)].flatMap((r) => [r[mk], r[pk]]);
    const lo = allP ? 0 : Math.floor(Math.min(0, d3.min(vals))), hi = Math.ceil(Math.max(allP ? 1 : 0, d3.max(vals)));
    const what = allP ? 'mean distance from the result' : 'figure minus result';
    const fmt = (v) => (v == null ? '–' : allP ? v.toFixed(2) : pp(v, 2));
    el.querySelectorAll('.pol-panel').forEach((n) => n.remove());
    const panel = (title, rows, isMean) => {
      const box = document.createElement('div');
      box.className = 'pol-panel' + (isMean ? ' is-mean' : '');
      box.innerHTML = `<p class="pol-panel__title">${esc(title)}</p>`;
      el.insertBefore(box, tip.el);
      const w = box.clientWidth, h = 170, m = { t: 8, r: 8, b: 34, l: 30 };
      const svg = d3.select(box).append('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
        .attr('aria-label', `${title}: ${what} of voting intention and of the projection, by days to the election, from more than a year before to the last two weeks. The figures are in the table below.`);
      const x = d3.scalePoint().domain(BUCKETS).range([m.l + 8, w - m.r - 8]);
      const y = d3.scaleLinear().domain([lo, hi]).range([h - m.b, m.t]);
      const g = svg.append('g').attr('class', 'grid');
      y.ticks(4).forEach((v) => {
        g.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('class', v === 0 ? 'pol-zero' : null);
        g.append('text').attr('x', m.l - 5).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').text(allP ? v : pp(v));
      });
      BUCKETS.forEach((b, i) => {
        if (w < 340 && ![0, 3, 5].includes(i)) return;
        g.append('text').attr('class', 'pol-tick').attr('x', x(b)).attr('y', h - m.b + 14).attr('text-anchor', 'middle').text(BUCKET_SHORT[b]);
      });
      g.append('text').attr('class', 'pol-tick').attr('x', m.l).attr('y', h - 3).text('days to the election');
      const have = rows.filter((r) => r[mk] != null).sort((a, b) => b.b - a.b);
      [['m', mk], ['p', pk]].forEach(([c, key]) => {
        svg.append('path').attr('class', `pol-line pol-cline pol-cline--${c}`).attr('d', d3.line().x((r) => x(r.b)).y((r) => y(r[key]))(have));
        svg.append('g').selectAll('circle').data(have).join('circle').attr('class', `pol-rrow__${c}`).attr('cx', (r) => x(r.b)).attr('cy', (r) => y(r[key])).attr('r', 3.8);
      });
      svg.append('rect').attr('class', 'overlay').attr('x', 0).attr('y', 0).attr('width', w).attr('height', h)
        .on('pointermove click', (ev) => {
          const px = d3.pointer(ev)[0], b = BUCKETS.reduce((a, c) => (Math.abs(x(c) - px) < Math.abs(x(a) - px) ? c : a));
          const r = rows.find((s) => s.b === b);
          const [gx, gy] = d3.pointer(ev, el);
          tip.show(`<p class="tt__meta">${esc(title)} · ${DAYS[b]} days before</p>` + (r && r[mk] != null
            ? `<dl class="tt__rows"><div><dt>Voting intention</dt><dd>${fmt(r[mk])}</dd></div><div><dt>Projection</dt><dd>${fmt(r[pk])}</dd></div>${isMean ? `<div><dt>Elections</dt><dd>${r.e}</dd></div>` : ''}<div><dt>Polls</dt><dd>${r.n}</dd></div>${allP && !isMean ? `<div><dt>Parties</dt><dd>${r.np}</dd></div>` : ''}</dl><p class="tt__note">${allP ? 'Mean distance from the result, in points.' : 'Figure minus result, in points.'}${isMean ? ` Elections: ${r.ys.replace(/ /g, ', ')}.` : ''}</p>`
            : '<p class="tt__note">No poll with both figures in this interval.</p>'), gx, gy);
        })
        .on('pointerleave', () => tip.hide());
    };
    const name = allP ? 'All parties' : D.P[k].n;
    panel(`${name}, ${years.length} elections`, sum, true);
    years.forEach((yy) => panel(String(yy), byY.get(yy), false));
    $('#conv-key').innerHTML = `<span><i class="pol-keydot pol-keydot--m"></i>voting intention</span><span><i class="pol-keydot pol-keydot--p"></i>projection</span><span>${allP ? 'mean distance from the result, in percentage points' : 'figure minus result, in percentage points; 0 is the result'}</span>`;
    // the text: the earliest and the last interval, every election counted once
    const a = sum.find((r) => r.b === 6), z = sum.find((r) => r.b === 1), n2w = (n) => (n === 1 ? 'one election' : `${n} elections`);
    const side = (v) => `${Math.abs(v).toFixed(1)} points ${v > 0 ? 'above' : 'below'} ${ITS(k)} result`;
    let text = '';
    if (a && z && a.e && z.e) {
      if (allP) {
        const both = years.filter((yy) => byY.get(yy).some((r) => r.b === 6) && byY.get(yy).some((r) => r.b === 1));
        const at = (yy, b, key) => byY.get(yy).find((r) => r.b === b)[key];
        const mN = both.filter((yy) => at(yy, 1, 'md') < at(yy, 6, 'md')).length, pN = both.filter((yy) => at(yy, 1, 'pd') < at(yy, 6, 'pd')).length;
        const closer = sum.filter((r) => r.e && r.pd < r.md).length, filled = sum.filter((r) => r.e).length;
        text = `${z.md < a.md && z.pd < a.pd ? 'Yes, both did' : z.md < a.md ? 'Voting intention did, the projection did not' : z.pd < a.pd ? 'The projection did, voting intention did not' : 'No'}. More than a year before an election, voting intention was on average ${a.md.toFixed(1)} points from the result and the projection ${a.pd.toFixed(1)}; in the last two weeks, ${z.md.toFixed(1)} and ${z.pd.toFixed(1)}. In the ${both.length} elections with polls that far ahead, voting intention ended closer than it began in ${mN} and the projection in ${pN}. The projection was the closer of the two in ${closer === filled ? `all ${filled}` : `${closer} of ${filled}`} intervals.`;
      } else {
        text = `${D.P[k].n}: more than a year before an election, voting intention was on average ${side(a.me)} and the projection ${side(a.pe)} (${n2w(a.e)}); in the last two weeks, ${side(z.me)} and ${side(z.pe)} (${n2w(z.e)}).`;
      }
    }
    $('#conv-text').textContent = text;
    const sets = d3.groups(D.distEl.filter((r) => r.k === 'all'), (r) => r.ks).map(([ks, rs]) => `${[...new Set(rs.map((r) => r.y))].join(', ')}: ${andList(ks.split(' ').map((q) => D.P[q].n))}`);
    $('#conv-note').textContent = (allP ? `Per election, only the parties with both figures in every poll before it are averaged, so each line compares the same parties throughout (${sets.join('; ')}). ` : 'A line above 0 means the figure was higher than the party’s result, below 0 lower. Averages of signed differences can hide misses in both directions; the table gives the distance too. ') +
      'This looks back with hindsight: a poll measures opinion at the time, not on election day, so a distance from the result is not an error of the poll. The cycle that ended in 2005 starts in January 2004. 2021: the result as declared in 2021.';
    const rowsT = [...sum.map((r) => ({ ...r, y: 'All' })), ...per.sort((p1, p2) => p1.y - p2.y)].sort((p1, p2) => (p1.y === 'All' ? -1 : p2.y === 'All' ? 1 : p1.y - p2.y) || p2.b - p1.b);
    $('#conv-table').innerHTML = table([['Election'], ['Days to the election'], ['Polls', 1], ['Voting intention, distance', 1], ['Projection, distance', 1]].concat(allP ? [] : [['Voting intention minus result', 1], ['Projection minus result', 1]]),
      rowsT.map((r) => `<tr><th scope="row">${r.y === 'All' ? `All (${r.e})` : r.y}</th><td>${DAYS[r.b]}</td><td class="num">${r.n}</td><td class="num">${r.md == null ? '–' : r.md.toFixed(2)}</td><td class="num">${r.pd == null ? '–' : r.pd.toFixed(2)}</td>${allP ? '' : `<td class="num">${pp(r.me, 2)}</td><td class="num">${pp(r.pe, 2)}</td>`}</tr>`));
  }

  // ---------- method and sources ----------
  function drawMethod() {
    const M = D.meta, ver = D.waves.filter((w) => w.st === 'verified_date'), only = D.waves.filter((w) => w.st === 'projection_only');
    const rowsOf2 = (k, key) => Object.values(D.waves).filter((w) => w.v[k] && w.v[k][key] != null);
    const own = ['afd', 'piraten', 'fw', 'bsw'].map((k) => { const ws = rowsOf2(k, 'p'); return { k, n: ws.length, d0: ws[0].d, d1: ws[ws.length - 1].d }; }).sort((a, b) => (a.d0 < b.d0 ? -1 : 1));
    const withPeriod = D.waves.filter((w) => w.f0).length, noPeriod = D.waves.filter((w) => !w.f0);
    const halves = D.waves.filter((w) => Object.values(w.v).some((r) => (r.p != null && r.p % 1) || (r.m != null && r.m % 1)));
    const added = D.waves.filter((w) => w.am);
    const modeEvent = D.events.find((e) => e.k === 'survey_mode');
    $('#glossary').innerHTML = `
<dt>Voting intention and projection</dt>
<dd>Both come from the same <i>Politbarometer</i> survey by Forschungsgruppe Wahlen (FGW). <b>Voting intention</b> (<i lang="de">politische Stimmung</i>) is the weighted result of the Sunday question. The weights correct for how likely people were to be selected and adjust the sample to the electorate by age, sex and education. The <b>projection</b> (<i lang="de">Projektion</i>) is a second step: FGW&rsquo;s model also uses answers about party ties, political beliefs and tactical considerations. FGW does not publish how much each of these contributes, so this page makes no claim about it. See FGW&rsquo;s <a href="${FGW}FAQ/">FAQ</a> and <a href="${FGW}Rund_um_die_Meinungsforschung/Methodik_Politbarometer/">survey methodology</a>.</dd>
<dt>The gap</dt>
<dd>Projection minus voting intention for the same party in the same poll, in percentage points, from the figures as FGW published them. Nearly all are whole numbers; ${halves.length} ${halves.length === 1 ? 'poll has' : 'polls have'} half points (${andList(halves.map((w) => dayS(w.d)))}). Where a party has only one of the two figures there is no gap; nothing is estimated, interpolated or worked out by subtraction, and no poll is made to add up to 100%. The gap describes two readings of one survey. It does not show that individual voters switched parties.</dd>
<dt>The polls</dt>
<dd><a href="${ZDF}"><i>Politbarometer</i></a> is a programme of the German public broadcaster ZDF; <a href="${FGW_HOME}">Forschungsgruppe Wahlen</a> (FGW) in Mannheim conducts the surveys for ZDF. This page holds ${num(M.releases)} polls published from ${day(M.first_release)} to ${day(M.last_release)}, ${num(M.paired_releases)} of them with both measures. ${only.length} have a projection only, each just before a federal election (${andList(only.map((w) => day(w.d)))}); they are left out of every comparison of the two measures. FGW&rsquo;s files go back to 1991; the page starts in January 2004, the first year of FGW&rsquo;s own archive of releases. The dates on the charts are publication dates. The lines join consecutive polls that have a figure and break where one is missing; a single figure between two gaps is a dot.</dd>
<dt>Survey period and people interviewed</dt>
<dd>FGW&rsquo;s two files give one date per poll and neither the survey period nor the number of people interviewed. Both are taken from FGW&rsquo;s own release of the same date, in its <a href="${FGW_ARCHIVE}">archive</a>: ${num(withPeriod)} of ${num(M.releases)} polls. For the other ${noPeriod.length} the archive has no release that carries that date (${andList([...d3.rollup(noPeriod, (v) => v.length, (w) => w.d.slice(0, 4))].map(([y, n]) => `${n} in ${y}`))}); they are cited by their publication date.</dd>
<dt>Corrections to FGW&rsquo;s files</dt>
<dd>The two measures are paired only when both files give the same date; no poll is ever paired by the nearest date. A slip in the files is corrected only where FGW&rsquo;s own release shows it: ${ver.map((w) => `the voting intention of the poll of <a href="${esc(w.ev)}">${day(w.d)}</a> is dated ${day(w.md)} in FGW&rsquo;s file`).concat(added.map((w) => `the ${w.am === 'mood' ? 'voting-intention' : 'projection'} file has no row for ${day(w.d)}, and its figures are taken from the text of <a href="${esc(w.ae)}">FGW&rsquo;s release of that day</a>`)).join('; ')}. A note in a cell of FGW&rsquo;s file is not a figure and counts as missing.</dd>
<dt>Parties</dt>
<dd>The parties carry the German names of FGW&rsquo;s files. CDU and CSU are published together. &ldquo;Linke&rdquo; is one column: the party stood as PDS until 2005 and as Die Linke.PDS until 2007. ${cap(andList(own.map((p) => `${THE[p.k]} ${p.d1 === M.last_release ? `${ITS(p.k) === 'their' ? 'have' : 'has'} a figure of ${ITS(p.k)} own since ${day(p.d0)}` : `had a figure of ${ITS(p.k)} own in ${p.n} polls between ${day(p.d0)} and ${day(p.d1)}`}`)))}. FGW&rsquo;s files hold no figure for the other parties together, and none is worked out here by subtraction, so the shares of a poll do not add up to 100%.</dd>
<dt>Smoothed lines</dt>
<dd>The switch &ldquo;Smoothed&rdquo; draws a trend on top of the published figures, which stay visible as thin lines. The trend is a LOESS curve: for each poll, a straight line is fitted to the ${SMOOTH_K} nearest polls of the same party, with nearer polls counting for more (tricube weights), and the trend is that line&rsquo;s value on the poll&rsquo;s date. A party&rsquo;s trend starts afresh where its figures are more than ${SMOOTH_BREAK} days apart, and stretches of fewer than ${SMOOTH_MIN} polls get none. The trend of the gap is fitted to the gap itself. It is a reading aid that I calculate; FGW does not publish it, and every number in the text, the readout, the tables and the download is the published figure.</dd>
<dt>Survey mode</dt>
<dd>Until December 2023 FGW describes the interviews as conducted by telephone. From the poll published on ${day(M.mode_change)} it describes them as conducted &ldquo;by telephone and online&rdquo; (<i lang="de">telefonisch und online</i>; <a href="${esc(modeEvent.u)}">FGW, January 2024</a>).</dd>
<dt>Days to the election</dt>
<dd>Each poll is assigned to the next federal election that took place, counting calendar days from publication to election day, in six intervals: 1&ndash;14, 15&ndash;30, 31&ndash;90, 91&ndash;180, 181&ndash;365 and more than 365 days. The polls of one election and interval are averaged, then every election counts once. Polls after the latest election join once the next one has taken place.</dd>
<dt>Closer to the result</dt>
<dd>For each federal election the last poll with both measures published in the 14 days before. Official results are valid second votes for Germany as a whole from the <a href="https://www.bundeswahlleiterin.de/dam/jcr/397735e3-0585-46f6-a0b5-2c60c5b83de6/btw_ab49_gesamt.pdf">Federal Returning Officer</a>; the votes of CDU and CSU are added before dividing, and nothing is rounded before comparing. The distance is the absolute difference between a figure and the result; per election it is averaged over the parties, and the elections are then averaged. For 2021 the main comparison uses the <a href="https://www.bundeswahlleiterin.de/bundestagswahlen/2021/archiv/ergebnisse/bund-99.html">final result as declared in 2021</a> (46,442,023 valid second votes); the switch repeats it with the <a href="https://www.bundeswahlleiterin.de/bundestagswahlen/2021/ergebnisse/bund-99.html">result after the partial rerun in Berlin</a> (46,298,387).</dd>
<dt>Towards the result</dt>
<dd>Every poll with both measures is compared with the official result of the next federal election that took place, in the same six intervals of days. Per election and party the polls of an interval are averaged; &ldquo;All parties&rdquo; is the mean over the parties that have both figures in every poll before that election; then every election counts once. For 2021 the result as declared in 2021 is used.</dd>
<dt>Sources</dt>
<dd><i>Forschungsgruppe Wahlen: Politbarometer</i>, with the survey period of each poll, as <a href="${FGW_HOME}">Forschungsgruppe Wahlen</a> asks; the surveys are conducted for ZDF&rsquo;s programme <a href="${ZDF}"><i>Politbarometer</i></a>. Party shares: FGW&rsquo;s long-term series, the files <a href="${FGW_FILES}1_Projektion.xlsx">1_Projektion.xlsx</a> and <a href="${FGW_FILES}2_Stimmung.xlsx">2_Stimmung.xlsx</a>. Survey periods and people interviewed: FGW&rsquo;s <a href="${FGW_ARCHIVE}">releases</a>. Election results: Die Bundeswahlleiterin. The figures behind every chart are in <a href="${BASE}data/series.json">series.json</a>, <a href="${BASE}data/gap_stats.json">gap_stats.json</a>, <a href="${BASE}data/countdown.json">countdown.json</a>, <a href="${BASE}data/accuracy.json">accuracy.json</a> and <a href="${BASE}data/result_distance.json">result_distance.json</a>. FGW&rsquo;s files were last read on ${M.fetched_at ? dayS(M.fetched_at.slice(0, 10)) : '–'}.</dd>`;
    $('#credit').textContent = 'German Democracy Lab · Data: Forschungsgruppe Wahlen: Politbarometer (surveys for ZDF), Die Bundeswahlleiterin · Built by Thomas Massie';
  }

  // ---------- start ----------
  function init(files) {
    prepare(files);
    drawExample();
    fillSeg($('#period'), periods(), 'period');
    on(['period'], drawMain);
    $('#reset').addEventListener('click', () => {
      state.parties.clear(); state.pin = null; state.cursor = null;
      if (state.period !== 'default') setState('period', 'default'); else drawMain();
    });
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && (state.pin || state.cursor)) { state.pin = null; state.cursor = null; showCursor(); } });
    $('#table-details').addEventListener('toggle', drawTable);
    $('#csv').addEventListener('click', (ev) => {
      const a = ev.currentTarget;
      if (a.dataset.url) URL.revokeObjectURL(a.dataset.url);
      a.dataset.url = URL.createObjectURL(new Blob(['\ufeff' + csvText()], { type: 'text/csv;charset=utf-8' }));
      a.href = a.dataset.url;
    });
    const LINES = [['raw', 'As published'], ['smooth', 'Smoothed']];
    fillSeg($('#lines'), LINES, 'lines');
    on(['lines'], drawMain);
    computeView();
    onWidth($('#proj'), drawMain);

    fillSeg($('#often-scope'), [['all', 'Since 2004'], ['since_2017', `Since ${d3.timeFormat('%b %Y')(parseD(D.meta.default_from))}`]], 'oftenScope');
    fillSeg($('#often-weight'), [['poll', 'Each poll once'], ['month', 'Each month once']], 'oftenWeight');
    on(['oftenScope', 'oftenWeight'], drawOften);
    drawOften();

    fillSeg($('#since-party'), NEAR_PARTIES.map((k) => [k, D.P[k].n]), 'sinceParty');
    const reSince = onWidth($('#since'), drawSince);
    fillSeg($('#since-lines'), LINES, 'lines');
    on(['sinceParty', 'lines'], reSince);

    fillSeg($('#near-measure'), [['size', 'Size of the gap'], ['direction', 'Direction']], 'nearMeasure');
    fillSeg($('#near-variant'), [['all', 'All elections'], ['same_cycles', 'Same elections throughout'], ['no_early', 'Without 2005 and 2025']], 'nearVariant');
    const reNear = onWidth($('#near'), drawNear);
    on(['nearMeasure', 'nearVariant'], reNear);

    fillSeg($('#result-set'), [['comparable', 'Every comparable party'], ['consistent', 'The same parties throughout']], 'resultSet');
    fillSeg($('#result-version'), [['main', '2021 as declared'], ['with_revised', '2021 after the Berlin rerun']], 'resultVersion');
    const reResult = onWidth($('#result'), drawResult);
    on(['resultSet', 'resultVersion'], reResult);

    fillSeg($('#conv-party'), [['all', 'All parties']].concat(NEAR_PARTIES.map((k) => [k, D.P[k].n])), 'convParty');
    fillSeg($('#conv-variant'), [['all', 'All elections'], ['same_cycles', 'Same elections throughout']], 'convVariant');
    const reConv = onWidth($('#conv'), drawConv);
    on(['convParty', 'convVariant'], reConv);

    drawMethod();
  }

  Promise.all(['parties', 'events', 'waves', 'series', 'gap_stats', 'countdown', 'countdown_elections', 'accuracy', 'accuracy_summary', 'late_projection', 'meta', 'result_distance', 'result_distance_elections'].map((n) => getJSON(`data/${n}.json`)))
    .then(init)
    .catch((e) => {
      const p = document.createElement('p');
      p.className = 'error';
      p.textContent = 'The data could not be loaded. ' + e.message;
      root.querySelector('.wrap:not(.masthead)').prepend(p);
      console.error(e);
    });
})();
