// Шапка: меню на узких экранах и подсветка текущего раздела на главной
(() => {
  const bar = document.getElementById('sb'), btn = document.getElementById('sbToggle'), nav = document.getElementById('sbNav');
  if (!bar || !btn || !nav) return;
  const isOpen = () => bar.classList.contains('is-open');
  const set = o => {
    bar.classList.toggle('is-open', o);
    btn.setAttribute('aria-expanded', String(o));
    btn.setAttribute('aria-label', o ? 'Закрыть меню' : 'Открыть меню');
  };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!isOpen()); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (isOpen() && !bar.contains(e.target)) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
  matchMedia('(min-width: 992px)').addEventListener('change', () => set(false));
  addEventListener('hashchange', () => { if (location.hash === '#contact-modal') set(false); });

  const links = [...nav.querySelectorAll('.sb-link[data-sec]')];
  if (links.length) {
    const ids = links.map(a => a.dataset.sec), els = ids.map(id => document.getElementById(id));
    const mark = () => {
      let cur = ids[0];
      els.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= innerHeight * 0.5) cur = ids[i]; });
      links.forEach(a => {
        const on = a.dataset.sec === cur;
        a.classList.toggle('is-current', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  }
})();
