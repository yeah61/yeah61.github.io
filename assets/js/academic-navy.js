(() => {
  const nav = document.querySelector('.yw-nav');
  if (!nav) return;
  const toggle = nav.querySelector('.yw-toggle');
  const menu = nav.querySelector('details');
  const links = nav.querySelector('#yw-links');
  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (menu) menu.open = false;
  };
  nav.classList.add('enhanced');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    close();
    if (!open) toggle.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) close();
    else if (menu && !menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target)) close();
    else if (menu && !menu.contains(e.target)) menu.open = false;
  });
  nav.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    } else if (toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  const research = document.getElementById('research');
  const link = links.querySelector('a[href$="#research"]');
  const home = links.querySelector('[aria-current="page"]');
  if (research && link && home && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        home.removeAttribute('aria-current');
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
        home.setAttribute('aria-current', 'page');
      }
    }, {rootMargin: '-16% 0px -60% 0px'});
    observer.observe(research);
  }
})();
