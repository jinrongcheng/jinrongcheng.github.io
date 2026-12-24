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
    // Clip the image, observe the figure: a fully clipped element never counts as visible
    document.querySelectorAll('[data-wipe]').forEach(figure => {
      figure.querySelector('img').classList.add('wipe');
      io.observe(figure);
    });
  }

  // Scroll effects: the name sinks behind the skyline, the books fill in, the line rolls
  const scrolls = [];
  const clamp = v => Math.min(1, Math.max(0, v));

  const name = document.querySelector('.hero h1');
  if (name && !still) {
    scrolls.push(() => {
      const y = Math.min(scrollY, innerHeight);
      name.style.transform = `translate3d(0, ${y * 0.42}px, 0)`;
    });
  }

  const canvas = document.querySelector('.wall canvas');
  if (canvas) {
    const TOTAL = 15000, DRIVE = 1576;
    const label = document.querySelector('[data-books]');
    const format = new Intl.NumberFormat('en-CA');
    const ctx = canvas.getContext('2d');
    let columns, cw, ch, drawn = 0, width = 0;
    const draw = count => {
      if (count < drawn) { ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); drawn = 0; }
      for (let i = drawn; i < count; i += 1) {
        const tall = 0.55 + ((i * 7919) % 100) / 300;   // uneven, like spines on a shelf
        ctx.fillStyle = i < DRIVE ? '#ff3b55' : ['#ffffff', '#aebbd0', '#d9e0ea'][(i * 31) % 3];
        ctx.fillRect((i % columns) * cw, Math.floor(i / columns) * ch + ch * (0.9 - tall), Math.max(1, cw * 0.62), ch * tall);
      }
      drawn = count;
    };
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
      width = w;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Math.ceil(Math.sqrt(TOTAL * (w / h) * 2.2));
      cw = w / columns;
      ch = h / Math.ceil(TOTAL / columns);
      drawn = 0;
    };
    const update = () => {
      const top = canvas.getBoundingClientRect().top;
      const p = still ? 1 : clamp((innerHeight - top) / (innerHeight * 0.9));
      const count = Math.round(TOTAL * p);
      draw(count);
      label.textContent = format.format(count);
    };
    size();
    scrolls.push(update);
    addEventListener('resize', () => { if (canvas.clientWidth !== width) { size(); update(); } });
  }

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
      const p = clamp((68 - route.getBoundingClientRect().top) / (route.offsetHeight - innerHeight + 68));
      track.style.transform = `translate3d(${-p * travel}px, 0, 0)`;
      const here = Math.round(p * (stops.length - 1));
      stops.forEach((s, i) => s.classList.toggle('here', i === here));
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
    const apply = key => {
      if (!buttons.some(b => b.dataset.filter === key)) key = 'all';
      let count = 0;
      jobs.forEach(job => {
        job.hidden = key !== 'all' && job.dataset.type !== key;
        if (!job.hidden) count += 1;
      });
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
      status.textContent = `Showing ${count} ${count === 1 ? 'role' : 'roles'}`;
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

  // Photo viewer
  const box = document.querySelector('.lightbox');
  if (box && box.showModal) {
    const image = box.querySelector('img');
    const caption = box.querySelector('p');
    document.querySelectorAll('.gallery button').forEach(button => {
      button.addEventListener('click', () => {
        const thumb = button.querySelector('img');
        image.src = thumb.src;
        image.alt = thumb.alt;
        image.width = thumb.getAttribute('width');
        image.height = thumb.getAttribute('height');
        caption.textContent = button.closest('figure').querySelector('figcaption').textContent;
        box.showModal();
      });
    });
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-close]')) box.close();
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
