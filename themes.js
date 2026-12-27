(() => {
  const allowed = ['campaign','editorial','minimal','archive'];
  const labels = {campaign:'Campaign',editorial:'Editorial',minimal:'Modern minimal',archive:'Digital archive'};
  const root = document.documentElement;
  try { const saved = localStorage.getItem('jrc-theme'); if (allowed.includes(saved)) root.dataset.theme = saved; } catch {}
  const init = () => {
    const nav = document.querySelector('.nav ul');
    if (nav && !nav.querySelector('.nav-more')) {
      const li = document.createElement('li');
      li.innerHTML = '<details class="nav-more"><summary>Explore</summary><ul><li><a href="/map/">Toronto map</a></li><li><a href="/impact/">Impact dashboard</a></li><li><a href="/timeline/">Career timeline</a></li><li><a href="/policy/">Policy notebook</a></li><li><a href="/publication/">Publication</a></li><li><a href="/data/">Civic data explorer</a></li><li><a href="/archive/">Digital archive</a></li><li><a href="/case-studies/">Case studies</a></li></ul></details>';
      nav.append(li);
      document.addEventListener('click', e => { if (!e.target.closest('.nav-more')) li.querySelector('details')?.removeAttribute('open'); });
    }
    const headerWrap = document.querySelector('.header .wrap');
    if (headerWrap && !headerWrap.querySelector('.site-tools')) {
      const tools = document.createElement('div'); tools.className = 'site-tools';
      const select = document.createElement('select'); select.className = 'theme-select'; select.setAttribute('aria-label','Choose website theme');
      allowed.forEach(value => { const option = document.createElement('option'); option.value = value; option.textContent = labels[value]; select.append(option); });
      select.value = allowed.includes(root.dataset.theme) ? root.dataset.theme : 'campaign';
      select.addEventListener('change', () => {
        const next = select.value; root.dataset.theme = next;
        try { localStorage.setItem('jrc-theme', next); } catch {}
        const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(root).getPropertyValue('--white').trim() || '#ffffff';
      });
      tools.append(select); headerWrap.append(tools);
    }
    const current = location.pathname.replace(/\/$/,'') || '/';
    document.querySelectorAll('.nav a[href]').forEach(a => { if (a.getAttribute('href').replace(/\/$/,'') === current) a.setAttribute('aria-current','page'); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();