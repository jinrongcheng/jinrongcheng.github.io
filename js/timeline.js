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
  addEventListener('beforeprint', () => jobs.forEach(j => set(j, true)), { signal: window.JRC_page?.signal });

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(found => found.forEach(f => {
    if (!f.isIntersecting) return;
    f.target.classList.add('in'); io.unobserve(f.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  jobs.forEach(j => io.observe(j));

  // The line fills as you read down it.
  const fill = () => {
    const r = list.getBoundingClientRect(), mark = innerHeight * 0.55;
    list.style.setProperty('--done', `${Math.max(0, Math.min(r.height, mark - r.top))}px`);
    jobs.forEach(j => j.classList.toggle('reached', j.getBoundingClientRect().top < mark));
  };
  addEventListener('scroll', fill, { passive: true, signal: window.JRC_page?.signal });
  list.addEventListener('transitionend', fill);
  fill();
})();
