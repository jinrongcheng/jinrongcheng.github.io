(() => {
  const list = document.querySelector('.jobs');
  if (!list || list.classList.contains('live')) return;
  const jobs = [...list.querySelectorAll('.job')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  list.classList.add('live');

  // Each role with more to say gets a button that opens it.
  const set = (job, open) => {
    const b = job.querySelector('.job-toggle'), more = job.querySelector('.job-more');
    if (!b) return;
    job.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
    b.firstChild.textContent = open ? 'Close' : 'What I did';
    more.inert = !open;
  };
  jobs.forEach((job, i) => {
    const more = job.querySelector('.job-more');
    if (!more) return;
    const inner = document.createElement('div');
    inner.append(...more.childNodes); more.append(inner); more.id = `role-${i}`;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'job-toggle'; b.setAttribute('aria-controls', more.id);
    b.innerHTML = `<span></span><span class="sr-only">: ${job.querySelector('h2').textContent}, ${job.querySelector('.job-org').textContent}</span>`;
    more.before(b);
    set(job, false);
    b.addEventListener('click', () => set(job, !job.classList.contains('open')));
  });
  if (jobs[0]) set(jobs[0], true);

  const all = document.createElement('button');
  all.type = 'button'; all.className = 'button open-all'; all.textContent = 'Open all roles';
  all.addEventListener('click', () => {
    const open = all.textContent === 'Open all roles';
    jobs.forEach(j => set(j, open));
    all.textContent = open ? 'Close all roles' : 'Open all roles';
  });
  list.before(all);
  addEventListener('beforeprint', () => jobs.forEach(j => set(j, true)));

  // At a glance: every role on one calendar, to show what overlapped.
  const glance = document.querySelector('[data-glance]');
  if (glance) {
    const month = s => { const [y, m] = s.split('-').map(Number); return (y - 2024) * 12 + m - 1; };
    const now = new Date(), today = (now.getFullYear() - 2024) * 12 + now.getMonth();
    const span = today + 1, pc = n => `${(n / span * 100).toFixed(2)}%`;
    const years = Array.from({ length: now.getFullYear() - 2023 }, (_, i) => 2024 + i);
    const grid = glance.querySelector('.glance-grid');
    grid.innerHTML = `<div class="glance-years" aria-hidden="true">${years.map(y => `<span style="left:${pc((y - 2024) * 12)}">${y}</span>`).join('')}</div>` + jobs.map((job, i) => {
      const a = month(job.dataset.start), z = job.dataset.end === 'now' ? today : Math.min(today, month(job.dataset.end));
      const name = job.querySelector('h2').textContent, org = job.querySelector('.job-org').textContent;
      return `<button type="button" data-job="${i}" data-type="${job.dataset.type}"${job.hasAttribute('data-rough') ? ' data-rough' : ''} aria-label="${name}, ${org}, ${job.querySelector('.job-when').textContent}" style="--a:${pc(a)};--w:${pc(z - a + 1)};--i:${i}"><span>${name.split(',')[0]} <small>${org.split(',')[0]}</small></span><i></i></button>`;
    }).join('');
    glance.hidden = false;
    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-job]');
      if (!b) return;
      const job = jobs[+b.dataset.job];
      if (job.hidden) document.querySelector('[data-filter="all"]').click();
      set(job, true);
      job.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      job.classList.remove('flash'); void job.offsetWidth; job.classList.add('flash');
    });
  }

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(found => found.forEach(f => {
    if (!f.isIntersecting) return;
    f.target.classList.add('in'); io.unobserve(f.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  jobs.forEach(j => io.observe(j));
  if (glance) io.observe(glance);

  // The line fills as you read down it.
  const fill = () => {
    if (!list.isConnected) return removeEventListener('scroll', fill);
    const r = list.getBoundingClientRect(), mark = innerHeight * 0.55;
    list.style.setProperty('--done', `${Math.max(0, Math.min(r.height, mark - r.top))}px`);
    jobs.forEach(j => j.classList.toggle('reached', j.getBoundingClientRect().top < mark));
  };
  addEventListener('scroll', fill, { passive: true });
  list.addEventListener('transitionend', fill);
  fill();
})();
