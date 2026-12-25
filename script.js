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
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-wipe]').forEach(figure => {
      figure.querySelector('img').classList.add('wipe');
      io.observe(figure);
    });
  }

  const scrolls = [];
  const clamp = v => Math.min(1, Math.max(0, v));

  // Hero name parallax: glides gently behind the Toronto skyline without vanishing
  const name = document.querySelector('.hero h1');
  if (name && !still) {
    let targetX = 0, targetY = 0, x = 0, y = 0, vx = 0, vy = 0, frame = 0;
    const place = () => {
      const sink = Math.min(scrollY, innerHeight) * 0.24;
      name.style.transform = `translate3d(${x.toFixed(2)}px, ${(sink + y).toFixed(2)}px, 0)`;
    };
    const spring = () => {
      vx = (vx + (targetX - x) * 0.05) * 0.8;
      vy = (vy + (targetY - y) * 0.05) * 0.8;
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
      hero.addEventListener('pointermove', e => aim((0.5 - e.clientX / innerWidth) * 26, (0.5 - e.clientY / innerHeight) * 14), { passive: true });
      hero.addEventListener('pointerleave', () => aim(0, 0));
    }
    scrolls.push(place);
  }

  // Statement words light up smoothly as you read down
  const statement = document.querySelector('.statement p');
  if (statement && !still) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
    const words = [...statement.children];
    scrolls.push(() => {
      const box = statement.getBoundingClientRect();
      const p = clamp((innerHeight * 0.88 - box.top) / (box.height + innerHeight * 0.28));
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    });
  }

  // Book wall: clean library shelves of 15,000 tiny book spines (1,576 in red).
  // Triggered once when the section comes into view so both the heading number and shelves finish cleanly at 15,000.
  const wall = document.querySelector('.wall');
  const canvas = wall?.querySelector('canvas');
  if (wall && canvas) {
    const TOTAL = 15000, DRIVE = 1576;
    const label = wall.querySelector('[data-books]');
    const format = new Intl.NumberFormat('en-CA');
    const ctx = canvas.getContext('2d');
    const paletteOther = ['#f2f5f9', '#d2dbe7', '#aebed2', '#8fa5c0', '#e3e9f2'];
    const paletteDrive = ['#e8213d', '#ff475e', '#c8102e'];

    let shelves = 12, perShelf = 1250, cw = 1, sh = 30, width = 0, height = 0;
    let currentCount = 0, animFrame = 0, started = false, finished = false;

    const layout = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return false;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      shelves = w < 520 ? 18 : w < 900 ? 14 : 12;
      perShelf = Math.ceil(TOTAL / shelves);
      sh = h / shelves;
      cw = w / perShelf;
      return true;
    };

    const drawShelfRails = () => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let r = 0; r < shelves; r += 1) {
        const y = Math.round((r + 1) * sh - 2);
        ctx.fillRect(0, y, width, 1.5);
      }
    };

    const drawBooks = count => {
      ctx.clearRect(0, 0, width, height);
      drawShelfRails();
      const clamped = Math.min(TOTAL, Math.max(0, Math.round(count)));
      const spineW = Math.max(0.7, cw * 0.78);
      for (let i = 0; i < clamped; i += 1) {
        const r = Math.floor(i / perShelf);
        const c = i % perShelf;
        const hash = ((i * 2654435761) >>> 0);
        const tallFrac = 0.56 + (hash % 36) / 100; // natural uneven spine heights 0.56..0.91
        const bookH = Math.max(4, (sh - 5) * tallFrac);
        const x = c * cw;
        const y = (r + 1) * sh - 2 - bookH;
        ctx.fillStyle = i < DRIVE
          ? paletteDrive[hash % paletteDrive.length]
          : paletteOther[hash % paletteOther.length];
        ctx.fillRect(x, y, spineW, bookH);
      }
      currentCount = clamped;
    };

    const setReadout = count => {
      const clamped = Math.min(TOTAL, Math.max(0, Math.round(count)));
      if (label) label.textContent = format.format(clamped);
      wall.style.setProperty('--books-progress', (clamped / TOTAL).toFixed(4));
    };

    const finishNow = () => {
      if (animFrame) { cancelAnimationFrame(animFrame); animFrame = 0; }
      started = true;
      finished = true;
      drawBooks(TOTAL);
      setReadout(TOTAL);
    };

    const animateIn = () => {
      if (started) return;
      started = true;
      if (still) { finishNow(); return; }
      const duration = 1150;
      const startTime = performance.now();
      const tick = now => {
        const t = clamp((now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3.2);
        const count = Math.round(TOTAL * eased);
        drawBooks(count);
        setReadout(count);
        if (t < 1) {
          animFrame = requestAnimationFrame(tick);
        } else {
          animFrame = 0;
          finished = true;
          drawBooks(TOTAL);
          setReadout(TOTAL);
        }
      };
      animFrame = requestAnimationFrame(tick);
    };

    if (layout()) {
      if (still || !('IntersectionObserver' in window)) {
        finishNow();
      } else {
        // Start empty until visible, or finish immediately if user already scrolled past
        drawBooks(0);
        setReadout(0);
        const io = new IntersectionObserver(entries => {
          const entry = entries[0];
          if (entry.isIntersecting || entry.boundingClientRect.bottom < innerHeight) {
            animateIn();
            io.disconnect();
          }
        }, { threshold: 0.2 });
        io.observe(wall);
        // Safety net if user jumps directly below the section
        if (wall.getBoundingClientRect().top < innerHeight * 0.8) {
          animateIn();
          io.disconnect();
        }
      }
    }

    addEventListener('resize', () => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      if (layout()) {
        drawBooks(finished ? TOTAL : currentCount);
        setReadout(finished ? TOTAL : currentCount);
      }
    });
  }

  // Transit route line: horizontal pinned scroll on desktop, vertical list on mobile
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

  // Photo viewer with proper focus restoration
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
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-close]')) close();
    });
    box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  }

  // Copy email address button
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
      try { await navigator.clipboard.writeText(copy.dataset.copy); say('Copied email address'); }
      catch { say('Copy failed — select the address above'); }
      timer = setTimeout(() => say('Copy email address'), 2200);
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
