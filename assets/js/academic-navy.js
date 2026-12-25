(() => {
  const nav = document.querySelector('.yw-nav');
  if (!nav) return;
  const toggle = nav.querySelector('.yw-toggle');
  const links = nav.querySelector('#yw-links');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  nav.classList.add('enhanced');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) close();
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target)) close();
  });
  nav.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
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

  const index = document.querySelector('.yw-about-index nav');
  if (!index) return;
  const anchors = Array.from(index.querySelectorAll('a[href^="#"]'));
  const sections = anchors.map(a => document.getElementById(a.hash.slice(1)));
  let current;
  function highlight() {
    const threshold = Math.max(nav.offsetHeight + 28, innerWidth < 768 ? index.getBoundingClientRect().bottom + 32 : 0);
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold || atEnd) active = i;
    });
    if (current === anchors[active]) return;
    if (current) current.removeAttribute('aria-current');
    current = anchors[active];
    if (current) current.setAttribute('aria-current', 'location');
  }
  highlight();
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('load', highlight);
})();
