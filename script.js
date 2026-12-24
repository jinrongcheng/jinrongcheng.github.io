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
