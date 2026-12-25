(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const menu = document.querySelector('.menu-button');
  const nav = document.getElementById('nav');
  if (menu && nav) {
    const set = open => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Close' : 'Menu';
    };
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.header')) set(false);
    });
  }

  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Photos uncover once as they scroll into view
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelector('img').classList.add('seen');
      io.unobserve(entry.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-wipe]').forEach(figure => {
      figure.querySelector('img').classList.add('wipe');
      io.observe(figure);
    });
  }

  const scrolls = [];
  const clamp = v => Math.min(1, Math.max(0, v));

  // Scroll effect: the name sinks gently behind the skyline
  const name = document.querySelector('.hero h1');
  if (name && !still) {
    let targetX = 0, targetY = 0, x = 0, y = 0, vx = 0, vy = 0, frame = 0;
    const place = () => {
      name.style.transform = `translate3d(${x.toFixed(2)}px, ${(Math.min(scrollY, innerHeight) * 0.36 + y).toFixed(2)}px, 0)`;
    };
    const spring = () => {
      vx = (vx + (targetX - x) * 0.04) * 0.82;
      vy = (vy + (targetY - y) * 0.04) * 0.82;
      x += vx;
      y += vy;
      place();
      frame = Math.abs(vx) + Math.abs(vy) > 0.02 ? requestAnimationFrame(spring) : 0;
    };
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const hero = name.closest('.hero');
      const aim = (nx, ny) => {
        targetX = nx; targetY = ny;
        if (!frame) frame = requestAnimationFrame(spring);
      };
      hero.addEventListener('pointermove', e => aim((0.5 - e.clientX / innerWidth) * 32, (0.5 - e.clientY / innerHeight) * 16), { passive: true });
      hero.addEventListener('pointerleave', () => aim(0, 0));
    }
    scrolls.push(place);
  }

  // Statement words light up as you read down
  const statement = document.querySelector('.statement p');
  if (statement && !still) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
    const words = [...statement.children];
    scrolls.push(() => {
      const box = statement.getBoundingClientRect();
      const p = clamp((innerHeight * 0.9 - box.top) / (box.height + innerHeight * 0.3));
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    });
  }

  // Book total rolls in like a departure board. Without motion or script it stays plain text.
  const total = document.querySelector('[data-books]');
  if (total && !still && 'IntersectionObserver' in window) {
    const value = total.textContent.trim();
    let column = 0;
    const reels = [...value].map(ch => {
      if (!/\d/.test(ch)) return `<span>${ch}</span>`;
      const turns = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join('');
      return `<span class="reel"><span style="--to:${10 + Number(ch)};--n:${column++}">${turns}</span></span>`;
    }).join('');
    total.innerHTML = `<span class="sr">${value}</span><span class="board" aria-hidden="true">${reels}</span>`;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      total.classList.add('rolled');
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(total.closest('h2'));
  }

  // Days until each event, by the Toronto calendar
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
  document.querySelectorAll('.countdown').forEach(el => {
    const days = Math.round((Date.parse(el.dataset.start) - Date.parse(today)) / 864e5);
    if (today > el.dataset.end) el.textContent = 'This conference has wrapped up';
    else if (days <= 0) el.textContent = 'On now';
    else el.textContent = days === 1 ? 'Starts tomorrow' : `${days} days away`;
    el.hidden = false;
  });

  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const format = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit' });
    const tick = () => { clock.textContent = `It’s ${format.format(new Date())} in Toronto.`; };
    tick();
    setInterval(tick, 30000);
  }

  // Printable experience page, with every detail open
  const print = document.querySelector('[data-print]');
  if (print) {
    print.hidden = false;
    print.addEventListener('click', () => window.print());
    addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  }

  // Transit route line
  const route = document.querySelector('.route');
  if (route && !still) {
    const track = route.querySelector('.track');
    const stops = [...track.children];
    const wide = matchMedia('(min-width: 861px) and (min-height: 560px)');
    let travel = 0;
    const measure = () => {
      route.classList.toggle('riding', wide.matches);
      track.style.transform = '';
      if (!wide.matches) { route.style.height = ''; return; }
      travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      route.style.height = `${travel + innerHeight}px`;
    };
    const roll = () => {
      if (!wide.matches) return;
      const denom = Math.max(1, route.offsetHeight - innerHeight + 68);
      const p = clamp((68 - route.getBoundingClientRect().top) / denom);
      track.style.transform = `translate3d(${(-p * travel).toFixed(2)}px, 0, 0)`;
      track.style.setProperty('--ridden', p.toFixed(4));
      const here = Math.round(p * (stops.length - 1));
      stops.forEach((s, i) => {
        s.classList.toggle('here', i === here);
        s.classList.toggle('passed', i < here);
      });
    };
    measure();
    scrolls.push(roll);
    addEventListener('resize', () => { measure(); roll(); });
  }

  if (scrolls.length) {
    let queued = false;
    const run = () => { queued = false; scrolls.forEach(fn => fn()); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  // Experience filters, kept in the URL (?show=campaigns)
  const filters = document.querySelector('.filters');
  if (filters) {
    const buttons = [...filters.querySelectorAll('button')];
    const jobs = [...document.querySelectorAll('.job')];
    const status = document.getElementById('filter-status');
    jobs.forEach((job, i) => { job.style.viewTransitionName = `job-${i}`; });
    const apply = key => {
      if (!buttons.some(b => b.dataset.filter === key)) key = 'all';
      let count = 0;
      jobs.forEach(job => {
        job.hidden = key !== 'all' && job.dataset.type !== key;
        if (!job.hidden) count += 1;
      });
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
      if (status) status.textContent = `Showing ${count} ${count === 1 ? 'role' : 'roles'}`;
      return key;
    };
    filters.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      const update = () => {
        const key = apply(button.dataset.filter);
        history.replaceState(null, '', key === 'all' ? location.pathname : `?show=${key}`);
      };
      if (document.startViewTransition && !still) document.startViewTransition(update);
      else update();
    });
    filters.hidden = false;
    apply(new URLSearchParams(location.search).get('show') || 'all');
  }

  // Photo viewer with focus restoration
  const box = document.querySelector('.lightbox');
  if (box && box.showModal) {
    const image = box.querySelector('img');
    const caption = box.querySelector('p');
    const morph = change => (document.startViewTransition && !still ? document.startViewTransition(change) : change());
    let source = null;
    let triggerBtn = null;
    const close = () => {
      image.style.viewTransitionName = 'photo';
      const done = morph(() => {
        box.close();
        image.style.viewTransitionName = '';
        if (source) source.style.viewTransitionName = 'photo';
      });
      const finish = () => {
        if (source) source.style.viewTransitionName = '';
        if (triggerBtn) triggerBtn.focus({ preventScroll: true });
      };
      if (done?.finished) done.finished.finally(finish);
      else finish();
    };
    document.querySelectorAll('.gallery button').forEach(button => {
      button.addEventListener('click', async () => {
        triggerBtn = button;
        source = button.querySelector('img');
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        image.width = source.getAttribute('width');
        image.height = source.getAttribute('height');
        caption.textContent = button.closest('figure').querySelector('figcaption').textContent;
        await image.decode().catch(() => {});
        source.style.viewTransitionName = 'photo';
        morph(() => {
          source.style.viewTransitionName = '';
          image.style.viewTransitionName = 'photo';
          box.showModal();
        });
      });
    });
    // Previous and next: buttons, arrow keys and swipe
    const all = [...document.querySelectorAll('.gallery button')];
    const step = by => {
      triggerBtn = all[(all.indexOf(triggerBtn) + by + all.length) % all.length];
      source = triggerBtn.querySelector('img');
      image.src = source.getAttribute('src');
      image.alt = source.alt;
      image.width = source.getAttribute('width');
      image.height = source.getAttribute('height');
      caption.textContent = triggerBtn.closest('figure').querySelector('figcaption').textContent;
      if (!still) image.animate([{ opacity: 0, transform: `translateX(${by * 32}px)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    };
    box.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => step(Number(b.dataset.step))));
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    let startX = null;
    image.addEventListener('pointerdown', e => { startX = e.clientX; image.setPointerCapture(e.pointerId); });
    image.addEventListener('pointerup', e => {
      if (startX !== null && Math.abs(e.clientX - startX) > 50) step(e.clientX < startX ? 1 : -1);
      startX = null;
    });
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-close]')) close();
    });
    box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  }

  // Copy the email address
  const copy = document.querySelector('[data-copy]');
  if (copy && navigator.clipboard) {
    const text = copy.firstElementChild;
    let timer;
    const say = words => {
      copy.classList.add('changing');
      setTimeout(() => { text.textContent = words; copy.classList.remove('changing'); }, 140);
    };
    copy.hidden = false;
    copy.setAttribute('aria-live', 'polite');
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try { await navigator.clipboard.writeText(copy.dataset.copy); say('Copied'); }
      catch { say('Copy failed, select the address above'); }
      timer = setTimeout(() => say('Copy email address'), 2000);
    });
  }

  // Cookie choice: analytics stays off until Accept
  const KEY = 'cookie-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const apply = value => { if (window.gtag) window.gtag('consent', 'update', { analytics_storage: value }); };
  const status = document.getElementById('cookie-choice-status');
  const show = value => { if (status) status.textContent = value ? (value === 'granted' ? 'Accepted' : 'Declined') : 'Not set yet'; };
  const choose = value => {
    try { localStorage.setItem(KEY, value); } catch {}
    apply(value);
    show(value);
    document.querySelector('.cookie-banner')?.remove();
  };
  const stored = read();
  if (stored === 'granted') apply('granted');
  show(stored);
  document.getElementById('accept-cookie-choice')?.addEventListener('click', () => choose('granted'));
  document.getElementById('decline-cookie-choice')?.addEventListener('click', () => choose('denied'));
  document.getElementById('reset-cookie-choice')?.addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch {}
    location.reload();
  });
  if (!stored) {
    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML = '<p>This site can use Google Analytics cookies to count visits. It works the same if you decline. <a href="/cookies">Cookie policy</a></p><button type="button" data-v="granted">Accept</button><button type="button" data-v="denied">Decline</button>';
    banner.addEventListener('click', e => { if (e.target.dataset.v) choose(e.target.dataset.v); });
    document.body.append(banner);
  }
})();
