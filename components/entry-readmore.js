/*
  "Read more" for the longer timeline entries. Works on the slides TimelineJS has already
  built, without changing the library or the timeline data:
    summary (from data/entry-summaries.json)
    [Read more] button
    the entry's full original text (hidden until expanded)
    source citation (always visible)
  index.html calls EntryReadMore.apply(slideElement, summaryHtml) from its decorate() pass,
  which runs again whenever slides change, so this must be safe to call repeatedly.
*/
(function () {
  function apply(slide, summary) {
    if (!slide || !summary) return;
    var content = slide.querySelector('.tl-text-content');
    if (!content || content.querySelector('.tl-readmore')) return;

    var body = Array.prototype.filter.call(content.children, function (c) {
      return c.tagName === 'P' && !c.classList.contains('tl-source');
    });
    if (!body.length) return;

    var lead = document.createElement('p');
    lead.className = 'tl-summary';
    lead.innerHTML = summary;   // trusted project data; may contain <em>

    var more = document.createElement('div');
    more.className = 'tl-more';
    more.id = slide.id + '-more';
    more.hidden = true;
    var label = document.createElement('p');
    label.className = 'tl-more-label';
    label.textContent = 'Full entry';
    more.appendChild(label);

    var headline = slide.querySelector('h2.tl-headline');
    var title = headline ? headline.textContent.trim() : 'this entry';
    var count = body.length === 1 ? '1 paragraph' : body.length + ' paragraphs';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tl-readmore';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', more.id);
    var text = document.createElement('span');
    var context = document.createElement('span');
    context.className = 'visually-hidden';
    context.textContent = ': ' + title;
    btn.appendChild(text);
    btn.appendChild(context);

    function set(open) {
      more.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      text.textContent = open ? 'Show less' : 'Read more (' + count + ')';
      slide.classList.toggle('tl-expanded', open);
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();   // keep the click away from TimelineJS's slide handlers
      set(more.hidden);
    });

    content.insertBefore(lead, body[0]);
    content.insertBefore(btn, body[0]);
    content.insertBefore(more, body[0]);
    body.forEach(function (p) { more.appendChild(p); });
    slide.classList.add('tl-has-summary');
    set(false);
  }

  window.EntryReadMore = { apply: apply };
})();
