// Corner vinyl player for the "Great Songs" Spotify playlist.
// Sound only ever comes from Spotify's official embed; the record moves only when Spotify reports playback.
(() => {
  const ID = '3EdBf8upBfKG4BoEeod60x';
  const PAGE = `https://open.spotify.com/playlist/${ID}`;
  const COVER = 'https://mosaic.scdn.co/640/ab67616d00001e024af6712744302e26fc824c55ab67616d00001e024b290fbf9bf98ce55b0610a4ab67616d00001e02884e8906f447301d588c8a39ab67616d00001e028940ac99f49e44f59e6f7fb3';
  const SONG = 'Great Songs playlist';
  const icon = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const PLAY = icon('M8 5v14l11-7z'), PAUSE = icon('M7 5h4v14H7zm6 0h4v14h-4z');

  const root = document.createElement('section');
  root.className = 'vp';
  root.setAttribute('aria-label', 'Soundtrack player');
  root.innerHTML = `
    <span class="vp-ground" aria-hidden="true"></span><p class="vp-invite" aria-hidden="true"><em class="vp-elect"><span>Elect</span></em><strong>Jin Rong Cheng</strong><span>Click on this<br>soundtrack &#8594;</span></p>
    <div class="vp-card">
      <button type="button" class="vp-turntable" aria-expanded="false" aria-label="Soundtrack: ${SONG}">
        <span class="vp-disc"><span class="vp-label" style="background-image:url(${COVER})"></span></span><span class="vp-lid" aria-hidden="true"><b></b><b></b><b></b></span><span class="vp-brand" aria-hidden="true">PIONEER&nbsp; PL-7</span><span class="vp-controls" aria-hidden="true"></span>
        <svg class="vp-arm" viewBox="0 0 100 100" aria-hidden="true"><g><path d="M88 12V55L85 64"/><path class="vp-head" d="M85.6 61.5L83.4 68"/></g><circle cx="88" cy="12" r="6"/></svg>
      </button>
      <div class="vp-more"><div>
        <p class="vp-prompt">Listen while you explore</p>
        <button type="button" class="vp-play" aria-label="Play ${SONG}">${PLAY}</button>
        <p class="vp-note" role="status"></p>
        <div class="vp-embed"><div></div></div>
      </div></div>
    </div>`;
  const month = Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', month: 'numeric' }).format(new Date()));
  root.classList.add('season-' + (month === 12 || month <= 2 ? 'winter' : month <= 5 ? 'spring' : month <= 8 ? 'summer' : 'fall'));
  document.body.append(root);

  const turntable = root.querySelector('.vp-turntable');
  const play = root.querySelector('.vp-play');
  const note = root.querySelector('.vp-note');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let controller, loading = false, wanted = false, playing = false, leaving, waiting;

  const say = html => { note.innerHTML = html; };
  const reflect = on => {
    playing = on;
    root.classList.toggle('playing', on);
    if (on) root.classList.add('heard');
    play.innerHTML = on ? PAUSE : PLAY;
    play.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${SONG}`);
    if (on) { clearTimeout(waiting); say(''); }
  };
  const fail = () => {
    loading = false;
    say(`Spotify didn’t load. <a href="${PAGE}" target="_blank" rel="noopener">Open the playlist</a>`);
  };
  const start = () => {
    controller.togglePlay();
    clearTimeout(waiting);
    // some browsers only let the visitor start an embedded player from inside it
    if (!playing) waiting = setTimeout(() => { if (!playing) say('Press play in the Spotify bar below.'); }, 2500);
  };
  const load = () => {
    if (loading || controller) return;
    loading = true;
    window.onSpotifyIframeApiReady = api => {
      api.createController(root.querySelector('.vp-embed > div'), { uri: `spotify:playlist:${ID}`, width: '100%', height: 88 }, c => {
        controller = c;
        c.addListener('ready', () => { if (wanted) { wanted = false; start(); } });
        c.addListener('playback_update', e => reflect(!e.data.isPaused && !e.data.isBuffering));
      });
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => { script.remove(); fail(); };
    document.body.append(script);
  };

  const open = () => {
    clearTimeout(leaving);
    if (root.classList.contains('open')) return;
    root.classList.add('open', 'met');
    turntable.setAttribute('aria-expanded', 'true');
    load();
  };
  const close = () => {
    clearTimeout(leaving);
    root.classList.remove('open');
    turntable.setAttribute('aria-expanded', 'false');
  };
  const toggle = () => {
    open();
    if (controller) start();
    else { wanted = true; load(); }
  };

  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(); });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leaving = setTimeout(close, 350); });
  root.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) open(); });
  root.addEventListener('focusout', e => { if (e.relatedTarget && !root.contains(e.relatedTarget)) close(); });
  turntable.addEventListener('click', () => {
    // first tap or Enter opens the player; once open, the record itself plays and pauses
    if (root.classList.contains('open')) toggle(); else open();
  });
  play.addEventListener('click', toggle);
  document.addEventListener('pointerdown', e => { if (!root.contains(e.target)) close(); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !root.classList.contains('open')) return;
    if (root.contains(document.activeElement)) turntable.focus();
    close();
  });

  // the invitation leaves once the visitor starts scrolling, and an open player tucks itself away
  let last = scrollY;
  addEventListener('scroll', () => {
    if (scrollY > 40) root.classList.add('met');
    if (Math.abs(scrollY - last) > 60) { last = scrollY; if (!root.matches(':hover')) close(); }
  }, { passive: true });
  if (scrollY > 40) root.classList.add('met');

  // sit above the cookie banner while it is showing
  const clear = () => {
    const banner = document.querySelector('.cookie-banner');
    root.style.setProperty('--lift', banner ? `${banner.offsetHeight + 16}px` : '0px');
  };
  clear();
  addEventListener('resize', clear);
  document.addEventListener('click', () => setTimeout(clear, 0));
  if (!hover.matches) root.classList.add('touch');

  // Keep the record playing across pages: while it plays, internal links swap
  // the page content in place instead of loading a new page (which would stop Spotify).
  const rerun = src => new Promise(done => {
    const el = document.createElement('script');
    el.src = src; el.onload = done; el.onerror = done;
    document.body.append(el);
  });
  const curtain = document.createElement('div');
  curtain.className = 'page-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="curtain-inner"><small>Toronto, Ontario</small><p>Jin Rong<br>Cheng</p><span class="curtain-bars"><i></i><i></i><i></i></span></div>';
  document.body.append(curtain);
  const swap = async (url, push) => {
    curtain.classList.add('on'); setTimeout(() => curtain.classList.remove('on'), 3000);
    await new Promise(r => setTimeout(r, 320));
    const html = await (await fetch(url)).text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    window.JRC_page?.abort();
    window.JRC_page = null;
    document.querySelectorAll('.snow').forEach(c => c.remove());
    ['.header', 'main', '.footer'].forEach(sel => {
      const fresh = doc.querySelector(sel), old = document.querySelector(sel);
      if (fresh && old) old.replaceWith(fresh);
    });
    document.querySelectorAll('dialog.jump').forEach(d => d.remove());
    document.title = doc.title;
    if (push) history.pushState(null, '', url);
    scrollTo(0, 0);
    const scripts = [...doc.querySelectorAll('script[src^="/"]')].map(el => el.getAttribute('src')).filter(src => !src.startsWith('/player.js'));
    for (const src of scripts) await rerun(src);
    clear();
    curtain.classList.remove('on');
  };
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (link && !link.target && new URL(link.href).origin === location.origin && new URL(link.href).pathname !== location.pathname) curtain.classList.add('on');
    if (!playing || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    if (!/^\/([a-z-]+\/?)?$/.test(url.pathname)) return;
    e.preventDefault();
    swap(url.pathname + url.search, true).catch(() => { location.href = url.href; });
  });
  addEventListener('popstate', () => { if (playing) swap(location.pathname + location.search, false).catch(() => location.reload()); });
})();
