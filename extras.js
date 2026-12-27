// Extras: snow, name letters, ribbon, counters, photo stack, photo tilt, quick jump, confetti.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const hero = document.querySelector('.hero');

  // Winter snow, in two layers: behind the name and in front of him
  const month = Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', month: 'numeric' }).format(new Date()));
  if (hero && !still && (month === 12 || month <= 3)) {
    const stage = hero.querySelector('.stage');
    let on = get('snow') !== 'off', seen = true, frame = 0, w = 0, h = 0, last = 0, wind = 0, gust = 0;
    const layers = [['far', 150, 0.8, 2.2, 0.95], ['near', 26, 2.4, 4.6, 0.85]].map(([cls, count, min, max, alpha]) => {
      const canvas = document.createElement('canvas');
      canvas.className = `snow ${cls}`;
      canvas.setAttribute('aria-hidden', 'true');
      if (cls === 'far') stage.querySelector('.back').after(canvas); else stage.append(canvas);
      const flakes = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: min + Math.random() * (max - min), p: Math.random() * 6.3 }));
      return { canvas, ctx: canvas.getContext('2d'), flakes, alpha };
    });
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = stage.clientWidth; h = stage.clientHeight;
      layers.forEach(l => { l.canvas.width = w * dpr; l.canvas.height = h * dpr; l.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); });
    };
    const draw = now => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      wind += (gust - wind) * 0.03;
      layers.forEach(({ ctx, flakes, alpha }) => {
        ctx.clearRect(0, 0, w, h);
        // a faint blue-grey edge keeps the flakes visible against the white sky
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.strokeStyle = 'rgba(105,130,165,0.4)';
        flakes.forEach(f => {
          f.y += (f.r * 14 * dt) / h;
          f.x += ((Math.sin(now / 1100 + f.p) * 9 + wind * f.r) * dt) / w;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          f.x = (f.x + 1) % 1;
          ctx.beginPath();
          ctx.arc(f.x * w, f.y * h, f.r, 0, 6.3);
          ctx.fill();
          ctx.stroke();
        });
      });
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      const run = on && seen && !document.hidden;
      if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
      if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
      layers.forEach(l => { l.canvas.hidden = !on; });
    };
    hero.addEventListener('pointermove', e => { gust = (e.clientX / innerWidth - 0.5) * 36; }, { passive: true });
    addEventListener('resize', size);
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(hero);
    size();
    sync();
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'foot-button';
    const label = () => { toggle.textContent = on ? 'Stop the snow' : 'Let it snow'; };
    toggle.addEventListener('click', () => { on = !on; set('snow', on ? 'on' : 'off'); label(); sync(); });
    label();
    document.querySelector('.footer small')?.append(' ', toggle);
  }

  // The name: letters drop in one by one, then hop toward the pointer
  const title = hero?.querySelector('h1');
  if (title && !still) {
    title.setAttribute('aria-label', title.textContent.trim().replace(/\s+/g, ' '));
    let n = 0;
    title.querySelectorAll('span').forEach(word => {
      word.setAttribute('aria-hidden', 'true');
      word.innerHTML = [...word.textContent].map(c => `<i style="--i:${n++}">${c}</i>`).join('');
    });
    title.classList.add('lettered');
    if (fine) {
      const letters = [...title.querySelectorAll('i')];
      hero.addEventListener('pointermove', e => {
        const boxes = letters.map(l => l.getBoundingClientRect());
        letters.forEach((l, i) => {
          const b = boxes[i];
          const d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
          const k = Math.max(0, 1 - d / (b.height * 0.9));
          l.style.translate = `0 ${(-k * b.height * 0.09).toFixed(1)}px`;
          l.classList.toggle('lit', k > 0.55);
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', () => letters.forEach(l => { l.style.translate = ''; l.classList.remove('lit'); }));
    }
  }

  // Campaign ribbon slides as you scroll
  const ribbon = document.querySelector('.ribbon p');
  if (ribbon && !still) {
    let queued = false;
    const slide = () => { queued = false; ribbon.style.transform = `translate3d(${(-scrollY * 0.35) % (ribbon.scrollWidth / 3)}px,0,0)`; };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(slide); } }, { passive: true });
    slide();
  }

  // Numbers count up the first time they show
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const el = entry.target, end = Number(el.dataset.count), start = performance.now();
      const step = now => {
        const t = Math.min(1, (now - start) / 1400);
        el.textContent = Math.round(end * (1 - (1 - t) ** 4)).toLocaleString('en-CA');
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.8 });
    document.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  }

  // Photo stack: drag, swipe, click or use the buttons
  const deck = document.querySelector('.deck');
  if (deck) {
    const cards = [...deck.children];
    const status = document.getElementById('deck-status');
    let order = cards.map((_, i) => i), busy = false;
    const lay = () => order.forEach((c, depth) => {
      const card = cards[c];
      card.style.zIndex = cards.length - depth;
      card.style.setProperty('--depth', Math.min(depth, 4));
      card.style.setProperty('--tilt', `${depth ? ((c * 47) % 13) - 6 : 0}deg`);
      card.style.translate = '';
      card.style.rotate = '';
      card.inert = depth > 0;
    });
    const say = () => { if (status) status.textContent = `Photo ${order[0] + 1} of ${cards.length}`; };
    const next = (dir = 1) => {
      if (busy) return;
      const card = cards[order[0]];
      const finish = () => { order.push(order.shift()); lay(); say(); busy = false; };
      if (still) return finish();
      busy = true;
      card.style.translate = `${dir * 115}% -4%`;
      card.style.rotate = `${dir * 14}deg`;
      setTimeout(finish, 260);
    };
    const back = () => { if (!busy) { order.unshift(order.pop()); lay(); say(); } };
    let from = null, dx = 0;
    deck.addEventListener('pointerdown', e => { from = e.clientX; dx = 0; deck.setPointerCapture(e.pointerId); deck.classList.add('dragging'); });
    deck.addEventListener('pointermove', e => {
      if (from === null || busy) return;
      dx = e.clientX - from;
      const card = cards[order[0]];
      card.style.translate = `${dx}px 0`;
      card.style.rotate = `${dx / 22}deg`;
    });
    const drop = e => {
      if (from === null) return;
      from = null;
      deck.classList.remove('dragging');
      if (Math.abs(dx) > 70) next(Math.sign(dx));
      else if (Math.abs(dx) < 6 && e.type === 'pointerup') next(1);
      else lay();
    };
    deck.addEventListener('pointerup', drop);
    deck.addEventListener('pointercancel', drop);
    document.querySelector('[data-deck="next"]')?.addEventListener('click', () => next(1));
    document.querySelector('[data-deck="back"]')?.addEventListener('click', back);
    lay();
    say();
  }

  // Role photos tip toward the pointer
  if (fine && !still) {
    document.querySelectorAll('.role .frame').forEach(f => {
      f.classList.add('tilt');
      f.addEventListener('pointermove', e => {
        const b = f.getBoundingClientRect();
        f.style.transform = `perspective(900px) rotateX(${((0.5 - (e.clientY - b.top) / b.height) * 7).toFixed(2)}deg) rotateY(${(((e.clientX - b.left) / b.width - 0.5) * 9).toFixed(2)}deg)`;
      });
      f.addEventListener('pointerleave', () => { f.style.transform = ''; });
    });
  }

  // Quick jump: press / or Ctrl/Cmd+K
  const pages = [['Home', '/'], ['About', '/about'], ['Experience', '/experience'], ['Projects', '/projects'], ['Events', '/events'], ['Contact', '/contact'], ['Media', '/media'],
    ['Campaign work', '/experience?show=campaigns'], ['Youth Impact Network of Canada', '/projects#yinc'], ['Send an email', 'mailto:jinrong.cheng0920@gmail.com']];
  const jump = document.createElement('dialog');
  if (jump.showModal) {
    jump.className = 'jump';
    jump.setAttribute('aria-label', 'Quick jump');
    jump.innerHTML = `<input type="search" placeholder="Where to?" aria-label="Search pages" autocomplete="off" spellcheck="false"><ul>${pages.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>`;
    document.body.append(jump);
    const input = jump.querySelector('input');
    const items = [...jump.querySelectorAll('li')];
    const shown = () => items.filter(li => !li.hidden).map(li => li.firstElementChild);
    const open = () => { input.value = ''; items.forEach(li => { li.hidden = false; }); jump.showModal(); input.focus(); };
    input.addEventListener('input', () => items.forEach(li => { li.hidden = !li.textContent.toLowerCase().includes(input.value.trim().toLowerCase()); }));
    jump.addEventListener('keydown', e => {
      const list = shown();
      if (e.key === 'Enter' && e.target === input && list[0]) { e.preventDefault(); list[0].click(); }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const at = list.indexOf(document.activeElement);
      list.at(e.key === 'ArrowDown' ? (at + 1) % list.length : Math.max(at, 0) - 1)?.focus();
    });
    jump.addEventListener('click', e => { if (e.target === jump || e.target.closest('a')) jump.close(); });
    addEventListener('keydown', e => {
      const typing = e.target.closest?.('input, textarea, select');
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        if (!jump.open) open();
      }
    });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'foot-button';
    button.textContent = 'Quick jump (press /)';
    button.addEventListener('click', open);
    document.querySelector('.footer small')?.append(' ', button);
  }

  // A little confetti when the email address is copied
  document.querySelector('[data-copy]')?.addEventListener('click', e => {
    if (still) return;
    const b = e.currentTarget.getBoundingClientRect();
    for (let i = 0; i < 36; i++) {
      const bit = document.createElement('i');
      bit.className = 'bit';
      bit.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top}px;background:${['#c8102e', '#0b1f3a', '#8fa3bf'][i % 3]}`;
      document.body.append(bit);
      const x = (Math.random() - 0.5) * 320, y = -60 - Math.random() * 150;
      bit.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${x}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${x * 1.25}px,${y + 190}px) rotate(${x * 2}deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(0.23,1,0.32,1)' }).onfinish = () => bit.remove();
    }
  });
})();

// Fly through the word TORONTO into the city, driven by scroll
(() => {
  const portal = document.querySelector('.portal');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (portal && !still) {
    portal.hidden = false;
    const canvas = portal.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const img = portal.querySelector('img');
    let w = 0, h = 0, size = 0, ox = 0, oy = 0, queued = false;
    const font = () => {
      ctx.font = `900 ${size}px Archivo, system-ui, sans-serif`;
      if ('fontStretch' in ctx) ctx.fontStretch = 'extra-condensed';
      ctx.textBaseline = 'alphabetic';
    };
    const measure = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = 200; font();
      size = Math.min(200 * (w * 0.92) / ctx.measureText('TORONTO').width, h * 0.7);
      font();
      // zoom into the stem of the second T
      const left = (w - ctx.measureText('TORONTO').width) / 2;
      ox = left + ctx.measureText('TORON').width + ctx.measureText('T').width / 2;
      oy = h / 2 + size * 0.06;
    };
    const draw = () => {
      queued = false;
      const box = portal.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
      const zoom = Math.exp(Math.min(1, p / 0.72) ** 1.6 * Math.log(90));
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#0b1f3a';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const drift = Math.min(1, p / 0.5);
      ctx.translate(ox + (w / 2 - ox) * drift, oy + (h / 2 - oy) * drift);
      ctx.scale(zoom, zoom);
      ctx.translate(-ox, -oy);
      font();
      ctx.textAlign = 'center';
      ctx.fillText('TORONTO', w / 2, h / 2 + size * 0.36);
      ctx.restore();
      canvas.style.opacity = 1 - Math.min(1, Math.max(0, (p - 0.62) / 0.14));
      img.style.transform = `scale(${(1.25 - p * 0.25).toFixed(3)})`;
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', () => { measure(); ask(); });
    document.fonts.ready.then(() => { measure(); ask(); });
    measure();
    draw();
  }

  // A spotlight follows the pointer across the dark sections
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.wall, .contact-band, .footer').forEach(el => {
      el.classList.add('spot');
      el.addEventListener('pointermove', e => {
        const b = el.getBoundingClientRect();
        el.style.setProperty('--x', `${e.clientX - b.left}px`);
        el.style.setProperty('--y', `${e.clientY - b.top}px`);
      }, { passive: true });
    });
  }
})();

// Name strip under the hero: Toronto time and the next event
(() => {
  const now = document.querySelector('[data-now]');
  if (!now) return;
  const zone = { timeZone: 'America/Toronto' };
  const clock = new Intl.DateTimeFormat('en-CA', { ...zone, hour: 'numeric', minute: '2-digit' });
  const tick = () => { now.textContent = `${clock.format(new Date())} right now`; };
  tick();
  setInterval(tick, 30000);
  const today = new Intl.DateTimeFormat('en-CA', zone).format(new Date());
  const next = [['Canada Model UN', '2027-03-12', '2027-03-14'], ['Toronto Model UN', '2027-04-02', '2027-04-04']].find(e => today <= e[2]);
  if (!next) return;
  const days = Math.round((Date.parse(next[1]) - Date.parse(today)) / 864e5);
  document.querySelector('[data-next]').textContent = next[0];
  document.querySelector('[data-next-in]').textContent = days <= 0 ? 'On now' : days === 1 ? 'Starts tomorrow' : `In ${days} days`;
})();
