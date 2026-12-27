(() => {
  const all = (window.JRC && window.JRC.writing) || [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const minutes = e => Math.max(1, Math.round(e.body.map(b => typeof b === 'string' ? b : [b.h, ...(b.list || [])].join(' ')).join(' ').split(/\s+/).length / 220));
  const meta = e => `${esc(e.category)} · ${esc(e.dateLabel || e.date)} · ${minutes(e)} min read`;
  const card = e => `<article class="entry"><p class="entry-meta">${meta(e)}</p><h3><a href="/article?id=${e.id}">${esc(e.title)}</a></h3><p>${esc(e.summary)}</p><p class="tags">${e.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p></article>`;

  const list = document.querySelector('[data-writing]');
  if (list) list.innerHTML = all.slice().sort((a, b) => b.date.localeCompare(a.date)).map(card).join('');

  const page = document.querySelector('[data-article]');
  if (page) {
    const e = all.find(x => x.id === new URLSearchParams(location.search).get('id'));
    if (!e) { page.innerHTML = '<div class="wrap page-head"><h1>Not found</h1><p>That piece isn’t here. <a href="/notebook">Go to the notebook</a>.</p></div>'; return; }
    document.title = `${e.title} | Jin Rong Cheng`;
    const heads = e.body.filter(b => b.h);
    let n = 0;
    const body = e.body.map(b => typeof b === 'string' ? `<p>${esc(b)}</p>` : b.h ? `<h2 id="s${++n}">${esc(b.h)}</h2>` : b.list ? `<ul>${b.list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : `<figure><img src="${esc(b.img)}" alt="${esc(b.alt || '')}" loading="lazy"><figcaption>${esc(b.caption || '')}</figcaption></figure>`).join('');
    const related = all.filter(x => x !== e && (x.category === e.category || x.tags.some(t => e.tags.includes(t)))).slice(0, 3);
    page.innerHTML = `<progress class="read-progress" max="1" value="0" aria-label="Reading progress"></progress>
      <header class="wrap page-head"><p class="entry-meta">${meta(e)}</p><h1>${esc(e.title)}</h1><p>${esc(e.summary)}</p><p class="entry-meta">By ${esc(e.author)}</p></header>
      <div class="wrap article-grid">${heads.length > 2 ? `<nav class="toc" aria-label="Contents"><ol>${heads.map((h, i) => `<li><a href="#s${i + 1}">${esc(h.h)}</a></li>`).join('')}</ol></nav>` : '<div></div>'}
      <div class="prose">${body}</div></div>
      ${related.length ? `<section class="wrap related"><h2>Related</h2>${related.map(card).join('')}</section>` : ''}`;
    const bar = page.querySelector('.read-progress'), text = page.querySelector('.prose');
    const move = () => { if (!bar.isConnected) return removeEventListener('scroll', move); const r = text.getBoundingClientRect(); bar.value = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height)); };
    addEventListener('scroll', move, { passive: true }); move();
  }
})();
