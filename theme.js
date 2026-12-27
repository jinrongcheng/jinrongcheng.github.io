(() => {
  // Style picker. Safe to run again after player.js swaps the header.
  const themes = [['campaign', 'Campaign', 'Bold and structured'], ['editorial', 'Editorial', 'Serif, newspaper calm'], ['minimal', 'Modern minimal', 'Quiet and clean'], ['archive', 'Digital archive', 'Paper, files and records']];
  const root = document.documentElement;
  const current = () => root.dataset.theme || 'campaign';
  const bar = document.querySelector('.header .wrap');
  if (!bar || bar.querySelector('.style-pick')) return;
  const box = document.createElement('div');
  box.className = 'style-pick';
  box.innerHTML = '<button type="button" class="style-button" aria-expanded="false" aria-controls="style-menu"><i aria-hidden="true"></i>Style</button>' +
    '<fieldset id="style-menu" hidden><legend>Choose a style</legend>' + themes.map(([id, name, note]) =>
      `<label data-swatch="${id}"><input type="radio" name="site-style" value="${id}"><i aria-hidden="true"></i><span><b>${name}</b>${note}</span></label>`).join('') + '</fieldset>';
  bar.insertBefore(box, bar.querySelector('.menu-button'));
  const button = box.querySelector('button'), menu = box.querySelector('fieldset');
  const open = on => { menu.hidden = !on; button.setAttribute('aria-expanded', String(on)); };
  const check = () => box.querySelectorAll('input').forEach(r => { r.checked = r.value === current(); });
  check();
  button.addEventListener('click', () => { open(menu.hidden); if (!menu.hidden) menu.querySelector(':checked').focus(); });
  menu.addEventListener('change', e => {
    const id = e.target.value;
    const apply = () => {
      if (id === 'campaign') delete root.dataset.theme; else root.dataset.theme = id;
      try { localStorage.setItem('jrc-style', id); } catch (err) { /* private window */ }
      dispatchEvent(new CustomEvent('stylechange'));
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply); else apply();
  });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); button.focus(); } });
  box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false); });
  document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) open(false); });
  // keep open tabs in step
  addEventListener('storage', e => {
    if (e.key !== 'jrc-style') return;
    if (e.newValue === 'campaign') delete root.dataset.theme; else root.dataset.theme = e.newValue;
    check();
  });
})();
