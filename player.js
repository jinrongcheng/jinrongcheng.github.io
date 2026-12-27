// Corner record player. The song plays through Spotify's official player, which only loads when asked for.
(() => {
  const TRACK = 'spotify:track:0wBaPbJ2qsbGqgnGbqBDgP';
  const PAGE = 'https://open.spotify.com/track/0wBaPbJ2qsbGqgnGbqBDgP';
  const COVER = 'https://i.scdn.co/image/ab67616d0000b27384d23874f5563d2771bed987';
  const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const PLAY = icon('M8 5v14l11-7z'), PAUSE = icon('M7 5h4v14H7zm6 0h4v14h-4z');

  const box = document.createElement('div');
  box.className = 'record';
  box.innerHTML = `<div class="record-card"><a href="${PAGE}" target="_blank" rel="noopener"><img alt="Album cover for What Becomes of the Brokenhearted by Jimmy Ruffin, open in Spotify" width="220" height="220"></a><div class="record-embed"><div></div></div></div><button type="button" aria-label="Play What Becomes of the Brokenhearted by Jimmy Ruffin">${PLAY}</button>`;
  document.body.append(box);
  const button = box.querySelector('button');
  const img = box.querySelector('img');
  const show = () => { if (!img.src) img.src = COVER; };
  box.addEventListener('pointerenter', show);
  box.addEventListener('focusin', show);

  let controller, loading = false;
  const load = () => {
    if (loading) return;
    loading = true;
    window.onSpotifyIframeApiReady = api => {
      api.createController(box.querySelector('.record-embed > div'), { uri: TRACK, width: '100%', height: 80 }, c => {
        controller = c;
        c.addListener('ready', () => c.play());
        c.addListener('playback_update', e => {
          const playing = !e.data.isPaused;
          box.classList.toggle('playing', playing);
          button.innerHTML = playing ? PAUSE : PLAY;
          button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} What Becomes of the Brokenhearted by Jimmy Ruffin`);
        });
      });
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    document.body.append(script);
  };
  button.addEventListener('click', () => {
    show();
    box.classList.add('open');
    if (controller) controller.togglePlay();
    else load();
  });
  const close = () => { if (!box.classList.contains('playing')) box.classList.remove('open'); };
  document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); button.blur(); } });
})();
