/*
  Exhibit navigation, outside TimelineJS:
  - a slim bar at the top of the page (stays visible while scrolling) with "Start",
    Previous / Next through the whole exhibit, one continuous four-era track, a link
    between the timeline and the comparison section, and a control to hide or show the
    timeline's navigation bar;
  - collapsing that navigation bar. TimelineJS's own layout is never changed: the timeline
    sits in #timeline-shell, and when collapsed the shell is cut off at the bottom of the
    slides, so only the navigation bar is hidden. Slides keep their full size and content.
  It only calls TimelineJS's public goToId() and listens to its "change" event.
*/
(function () {
  var ERA_YEARS = ['1938–45', '1946–59', '1960–69', '1970–75'];
  var NUMERALS = ['I', 'II', 'III', 'IV'];

  function init(opts) {
    var tl = opts.timeline;
    var order = opts.order;           // slide ids in exhibit order, title first
    var info = opts.info;             // id -> { kind: 'title'|'chapter'|'entry', era: 0-3 or -1, headline, date }
    var bar = document.getElementById('exhibit-bar');
    var shell = document.getElementById('timeline-shell');
    var embed = document.getElementById('timeline-embed');
    var strip = document.getElementById('timenav-strip');
    var compare = document.getElementById('era-compare');
    if (!bar || !shell || !embed) return;

    var entries = order.filter(function (id) { return info[id].kind === 'entry'; });
    var q = function (sel) { return bar.querySelector(sel); };
    var prevBtn = q('.xb-prev'), nextBtn = q('.xb-next'), startBtn = q('.xb-start');
    var whereEl = q('.xb-where'), toggleBtn = q('.xb-toggle'), jump = q('.xb-jump');
    var showBtn = strip && strip.querySelector('.ts-show'), stripNow = strip && strip.querySelector('.ts-now');

    // ---------- Four-era track: one continuous bar, one button per era ----------
    var track = q('.xb-track');
    var eraBtns = NUMERALS.map(function (n, i) {
      var chapterId = order.filter(function (id) { return info[id].kind === 'chapter' && info[id].era === i; })[0];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'xb-era xb-era-' + (i + 1);
      b.innerHTML = '<span class="xb-era-num">' + n + '</span><span class="xb-era-years"> ' + ERA_YEARS[i] + '</span>';
      b.setAttribute('aria-label', 'Part ' + n + ', ' + ERA_YEARS[i] + ': ' + (info[chapterId] ? info[chapterId].headline.replace(/^Part [IV]+:\s*/, '') : ''));
      b.addEventListener('click', function () { go(chapterId); });
      track.appendChild(b);
      return b;
    });
    var marker = document.createElement('span');
    marker.className = 'xb-marker';
    marker.setAttribute('aria-hidden', 'true');
    track.appendChild(marker);

    function go(id) {
      if (!id) return;
      tl.goToId(id);
      // From the comparison section, bring the timeline back into view.
      if (!timelineVisible()) shell.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    }
    startBtn.addEventListener('click', function () { go(order[0]); });
    prevBtn.addEventListener('click', function () { go(order[order.indexOf(tl.current_id) - 1]); });
    nextBtn.addEventListener('click', function () { go(order[order.indexOf(tl.current_id) + 1]); });

    function label(id) {
      var s = info[id];
      if (!s) return '';
      return s.kind === 'title' ? 'Exhibit start' : s.headline;
    }

    function update(id) {
      var i = order.indexOf(id), s = info[id];
      if (i < 0 || !s) return;
      var prev = order[i - 1], next = order[i + 1];
      prevBtn.disabled = !prev;
      nextBtn.disabled = !next;
      prevBtn.setAttribute('aria-label', prev ? 'Previous: ' + label(prev) : 'Previous (this is the start)');
      nextBtn.setAttribute('aria-label', next ? 'Next: ' + label(next) : 'Next (this is the last entry)');
      prevBtn.title = prev ? 'Previous: ' + label(prev) : '';
      nextBtn.title = next ? 'Next: ' + label(next) : '';
      startBtn.disabled = s.kind === 'title';

      var where;
      if (s.kind === 'title') where = 'Introduction';
      else if (s.kind === 'chapter') where = 'Part ' + NUMERALS[s.era] + ' introduction';
      else where = 'Entry ' + (entries.indexOf(id) + 1) + ' of ' + entries.length;
      whereEl.textContent = where;

      eraBtns.forEach(function (b, n) {
        b.classList.toggle('is-current', n === s.era);
        if (n === s.era) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      // Position marker: how far through the whole exhibit this slide is, along all four eras.
      var pct = order.length > 1 ? (i / (order.length - 1)) * 100 : 0;
      marker.style.left = pct + '%';
      marker.hidden = s.kind === 'title';

      if (stripNow) stripNow.textContent = s.kind === 'title' ? 'Introduction' : s.headline + (s.date ? ' (' + s.date + ')' : '');
    }
    tl.on('change', function (e) { update(e.unique_id); });
    update(tl.current_id || order[0]);

    // ---------- "Compare eras" / "Back to the timeline" ----------
    var timelineInView = true;
    function timelineVisible() { return timelineInView; }
    function setJump() {
      if (timelineInView || !compare) {
        jump.innerHTML = 'Compare<span class="xb-long"> eras</span>';
        jump.href = '#era-compare';
        jump.className = 'xb-jump xb-jump-down';
        jump.setAttribute('aria-label', 'Go to the era comparison below the timeline');
      } else {
        jump.textContent = 'Timeline';
        jump.href = '#timeline-shell';
        jump.className = 'xb-jump xb-jump-up';
        jump.setAttribute('aria-label', 'Back to the timeline');
      }
    }
    // The visitor is "at the comparison" once its top has reached the upper half of the
    // window. (Measured from the comparison rather than the timeline, because a short page
    // may not scroll far enough to take the timeline fully off screen.)
    var ticking = false;
    function measure() {
      ticking = false;
      if (!compare) return;
      var inView = compare.getBoundingClientRect().top >= window.innerHeight * 0.5;
      if (inView !== timelineInView) { timelineInView = inView; setJump(); }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(measure); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    setJump();
    measure();
    jump.addEventListener('click', function (e) {
      var target = document.querySelector(jump.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    // ---------- Hide / show the timeline navigation bar ----------
    var collapsed = false;
    function timenav() { return embed.querySelector('.tl-timenav'); }
    function sizeShell() {
      if (!collapsed) { shell.style.height = ''; return; }
      var slider = embed.querySelector('.tl-storyslider');
      if (slider) shell.style.height = slider.offsetHeight + 'px';
    }
    function setCollapsed(c) {
      collapsed = c;
      shell.classList.toggle('is-collapsed', c);
      document.body.classList.toggle('timenav-collapsed', c);
      // The hidden bar must not be reachable by keyboard or screen reader.
      [timenav(), embed.querySelector('.tl-menubar')].forEach(function (el) {
        if (!el) return;
        if (c) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); }
        else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
      });
      sizeShell();
      if (strip) strip.hidden = !c;
      toggleBtn.setAttribute('aria-expanded', String(!c));
      toggleBtn.querySelector('.xb-toggle-text').innerHTML = (c ? 'Show' : 'Hide') + '<span class="xb-long"> timeline</span>';
      toggleBtn.setAttribute('aria-label', c ? 'Show the timeline navigation bar' : 'Hide the timeline navigation bar');
      try { sessionStorage.setItem('timenav-collapsed', c ? '1' : '0'); } catch (err) { /* private mode */ }
    }
    toggleBtn.addEventListener('click', function () { setCollapsed(!collapsed); });
    if (showBtn) showBtn.addEventListener('click', function () { setCollapsed(false); showBtn.blur(); toggleBtn.focus(); });
    // TimelineJS resizes the slides when the window changes size; keep the cut-off in step.
    var slider = embed.querySelector('.tl-storyslider');
    if (slider && 'ResizeObserver' in window) new ResizeObserver(sizeShell).observe(slider);
    window.addEventListener('resize', sizeShell);
    var tn = timenav();
    if (tn) toggleBtn.setAttribute('aria-controls', tn.id || (tn.id = 'tl-timenav'));
    var saved = null;
    try { saved = sessionStorage.getItem('timenav-collapsed'); } catch (err) { /* private mode */ }
    setCollapsed(saved === '1');

    bar.hidden = false;
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  window.ExhibitNav = { init: init };
})();
