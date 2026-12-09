/*
  "Fashion Through Changing Times": pick two eras and compare them side by side.
  Content comes from data/era-comparison.json. No libraries. This file never changes
  the timeline; its "drawn from" links only ask it to open a slide (window.timeline.goToId).
*/
(function () {
  var root = document.getElementById('era-compare');
  if (!root) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Slide headlines, used as the "drawn from" link text.
  function loadHeadlines() {
    return fetch('data/timeline.json').then(function (r) { return r.json(); }).then(function (t) {
      var map = {};
      t.events.forEach(function (e) { map[e.unique_id] = e.text.headline; });
      return map;
    }).catch(function () { return {}; });
  }

  Promise.all([
    fetch('data/era-comparison.json').then(function (r) { return r.json(); }),
    loadHeadlines()
  ]).then(function (res) { build(res[0], res[1]); })
    .catch(function () {
      root.querySelector('.ec-results').textContent = 'The era comparison could not be loaded.';
    });

  function build(data, headlines) {
    var eras = data.eras;
    var byId = {};
    eras.forEach(function (e, i) { e.index = i + 1; byId[e.id] = e; });
    var pickersEl = root.querySelector('.ec-pickers');
    var results = root.querySelector('.ec-results');
    var groups = [
      { name: 'ec-first', legend: 'First era' },
      { name: 'ec-second', legend: 'Second era' }
    ];

    groups.forEach(function (g) {
      var fs = el('fieldset', 'ec-picker');
      fs.appendChild(el('legend', null, g.legend));
      var opts = el('div', 'ec-options');
      eras.forEach(function (era) {
        var label = el('label', 'ec-option ec-era-' + era.index);
        var input = document.createElement('input');
        input.type = 'radio'; input.name = g.name; input.value = era.id;
        var span = el('span');
        span.appendChild(el('strong', null, 'Part ' + era.numeral + ' · ' + era.years));
        span.appendChild(document.createTextNode(era.title));
        label.appendChild(input); label.appendChild(span);
        opts.appendChild(label);
      });
      fs.appendChild(opts);
      pickersEl.appendChild(fs);
    });

    root.querySelector('.ec-clear').addEventListener('click', function () {
      root.querySelectorAll('.ec-option input').forEach(function (i) { i.checked = false; });
      update();
    });
    root.addEventListener('change', function (e) {
      if (e.target.matches('.ec-option input')) update();
    });
    update();

    function picked(name) {
      var i = root.querySelector('input[name="' + name + '"]:checked');
      return i ? byId[i.value] : null;
    }

    function update() {
      var a = picked('ec-first'), b = picked('ec-second');
      // The same era can't be picked on both sides.
      root.querySelectorAll('input[name="ec-first"]').forEach(function (i) { i.disabled = !!b && i.value === b.id; });
      root.querySelectorAll('input[name="ec-second"]').forEach(function (i) { i.disabled = !!a && i.value === a.id; });
      root.querySelector('.ec-clear').hidden = !a && !b;

      results.innerHTML = '';
      if (!a || !b) {
        var msg = !a && !b ? 'Choose one era under “First era” and another under “Second era” to compare them here.'
          : 'Now choose ' + (a ? 'a second era' : 'a first era') + ' to complete the comparison.';
        results.appendChild(el('p', 'ec-empty', msg));
        return;
      }
      results.appendChild(render(a, b));
    }

    function render(a, b) {
      var pair = [a, b];
      var wrap = el('div', 'ec-compare');
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Comparison of Part ' + a.numeral + ' and Part ' + b.numeral);

      pair.forEach(function (era) {
        var head = el('div', 'ec-colhead ec-colheads ec-era-' + era.index);
        head.appendChild(el('span', 'ec-kicker', 'Part ' + era.numeral + ' · ' + era.years));
        head.appendChild(el('h3', null, era.title));
        wrap.appendChild(head);
      });

      // Clothing examples, one row per era, above the written topics.
      if (pair.some(function (era) { return era.images && era.images.length; })) {
        wrap.appendChild(el('h4', 'ec-topic', 'What women wore: examples from each era'));
        pair.forEach(function (era) {
          var cell = el('div', 'ec-cell ec-gallery-cell ec-era-' + era.index);
          cell.appendChild(el('span', 'ec-celltag', 'Part ' + era.numeral + ' · ' + era.title));
          var gallery = el('div', 'ec-gallery');
          (era.images || []).forEach(function (img) { gallery.appendChild(figure(era, img)); });
          cell.appendChild(gallery);
          wrap.appendChild(cell);
        });
      }

      data.topics.forEach(function (topic) {
        wrap.appendChild(el('h4', 'ec-topic', topic.label));
        pair.forEach(function (era) {
          var cell = el('div', 'ec-cell ec-era-' + era.index);
          cell.appendChild(el('span', 'ec-celltag', 'Part ' + era.numeral + ' · ' + era.title));
          var ul = el('ul');
          era[topic.key].forEach(function (p) { ul.appendChild(el('li', null, p)); });
          cell.appendChild(ul);
          wrap.appendChild(cell);
        });
      });

      pair.forEach(function (era) {
        var box = el('div', 'ec-cell ec-sources ec-era-' + era.index);
        box.appendChild(el('span', 'ec-celltag', 'Part ' + era.numeral + ' · ' + era.title));
        box.appendChild(el('span', 'ec-sources-label', 'Drawn from these timeline entries'));
        var ul = el('ul');
        era.sources.forEach(function (id) {
          var li = el('li');
          var btn = el('button', 'ec-link', headlines[id] || id);
          btn.type = 'button';
          btn.setAttribute('aria-label', 'Open “' + (headlines[id] || id) + '” in the timeline above');
          btn.addEventListener('click', function () { openSlide(id); });
          li.appendChild(btn);
          ul.appendChild(li);
        });
        box.appendChild(ul);
        wrap.appendChild(box);
      });
      return wrap;
    }

    // One clothing example: a 3:4 thumbnail (cropped with object-fit, never stretched) that
    // opens the whole image, plus the date, caption, credit, and source link.
    function figure(era, img) {
      var fig = el('figure', 'ec-fig');
      var btn = el('button', 'ec-thumb');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Enlarge image: ' + img.caption + ' (' + img.date + ')');
      var im = document.createElement('img');
      im.src = img.src;
      im.alt = img.alt;
      im.loading = 'lazy';
      im.decoding = 'async';
      if (img.focus) im.style.objectPosition = img.focus;
      im.addEventListener('error', function () {
        btn.replaceWith(el('span', 'ec-thumb ec-thumb-missing', 'Image unavailable. Use the source link below.'));
      });
      btn.appendChild(im);
      btn.appendChild(el('span', 'ec-thumb-date', img.date));
      btn.addEventListener('click', function () { openLightbox(era, img, btn); });
      fig.appendChild(btn);

      var cap = el('figcaption');
      cap.appendChild(el('span', 'ec-fig-text', img.caption));
      var credit = el('span', 'ec-fig-credit', img.credit + '. ');
      credit.appendChild(sourceLink(img));
      cap.appendChild(credit);
      fig.appendChild(cap);
      return fig;
    }

    function sourceLink(img) {
      var a = el('a', 'ec-source', 'Source');
      a.href = img.source;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('aria-label', 'Source for “' + img.caption + '” (opens in a new tab)');
      return a;
    }

    // Enlarged view: the full, uncropped image with everything known about it.
    var box, lastTrigger;
    function openLightbox(era, img, trigger) {
      if (!box) box = buildLightbox();
      lastTrigger = trigger;
      box.className = 'ec-lightbox ec-era-' + era.index;
      box.querySelector('.ec-lb-kicker').textContent = 'Part ' + era.numeral + ' · ' + era.years + ' · ' + img.date;
      var full = box.querySelector('.ec-lb-img');
      full.src = img.src;
      full.alt = img.alt;
      box.querySelector('.ec-lb-caption').textContent = img.caption;
      var credit = box.querySelector('.ec-lb-credit');
      credit.textContent = img.credit + '.';
      if (img.license) {
        credit.appendChild(document.createTextNode(' '));
        var lic = el('a', null, img.license.label);
        lic.href = img.license.url; lic.target = '_blank'; lic.rel = 'noopener';
        credit.appendChild(lic);
        credit.appendChild(document.createTextNode('.'));
      }
      var note = box.querySelector('.ec-lb-note');
      note.textContent = img.note || '';
      note.hidden = !img.note;
      var links = box.querySelector('.ec-lb-links');
      links.innerHTML = '';
      var src = sourceLink(img);
      src.textContent = 'View the source';
      links.appendChild(src);
      if (img.timeline) {
        var go = el('button', 'ec-link', 'Also in the timeline: ' + (headlines[img.timeline] || img.timeline));
        go.type = 'button';
        go.addEventListener('click', function () { lastTrigger = null; box.close(); openSlide(img.timeline); });
        links.appendChild(go);
      }
      box.showModal();
      box.querySelector('.ec-lb-close').focus();
    }

    function buildLightbox() {
      var d = el('dialog', 'ec-lightbox');
      d.setAttribute('aria-labelledby', 'ec-lb-caption');
      var close = el('button', 'ec-button ec-lb-close', 'Close');
      close.type = 'button';
      close.addEventListener('click', function () { d.close(); });
      var imgWrap = el('div', 'ec-lb-media');
      imgWrap.appendChild(el('img', 'ec-lb-img'));
      var text = el('div', 'ec-lb-text');
      text.appendChild(el('span', 'ec-lb-kicker'));
      var cap = el('p', 'ec-lb-caption');
      cap.id = 'ec-lb-caption';
      text.appendChild(cap);
      text.appendChild(el('p', 'ec-lb-credit'));
      text.appendChild(el('p', 'ec-lb-note'));
      text.appendChild(el('div', 'ec-lb-links'));
      d.appendChild(close);
      d.appendChild(imgWrap);
      d.appendChild(text);
      // Clicking the dimmed backdrop closes it; Escape is handled by <dialog>.
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      d.addEventListener('close', function () {
        if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
      });
      root.appendChild(d);
      return d;
    }
  }

  function openSlide(id) {
    var tl = window.timeline;
    var embed = document.getElementById('timeline-embed');
    if (embed) embed.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (tl && tl.goToId) tl.goToId(id);
  }
})();
