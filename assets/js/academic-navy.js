(() => {
  const nav = document.querySelector('.yw-nav');
  if (!nav) return;
  const toggle = nav.querySelector('.yw-toggle');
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
  // About and Research share a section index. Anchors work without scripting.
  const index = document.querySelector('.yw-about-index nav');
  if (!index) return;
  const anchors = Array.from(index.querySelectorAll('a[href^="#"]'));
  const sections = anchors.map(a => document.getElementById(a.hash.slice(1)));
  const picker = document.querySelector('.yr-picker');
  const select = picker?.querySelector('select');
  if (select) {
    anchors.forEach(a => select.add(new Option(a.textContent, a.hash)));
    select.addEventListener('change', () => {
      const section = sections[select.selectedIndex];
      location.hash = section.id;
      section.focus({preventScroll:true});
    });
    picker.hidden = false;
    index.classList.add('has-picker');
  }
  let current;
  function highlight() {
    const compact = innerWidth < 768;
    const bar = picker || index;
    const threshold = Math.max(104, compact ? bar.getBoundingClientRect().bottom + 30 : 0);
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold || atEnd) active = i;
    });
    // A short final section may be visible together with the linked project.
    if (atEnd && location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target && target.getBoundingClientRect().top >= nav.offsetHeight - 1) {
        const linked = sections.findIndex(section => section.contains(target));
        if (linked >= 0) active = linked;
      }
    }
    if (current === anchors[active]) return;
    if (current) current.removeAttribute('aria-current');
    current = anchors[active];
    if (current) current.setAttribute('aria-current', 'location');
    if (select) select.selectedIndex = active;
  }
  highlight();
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('hashchange', highlight);
  window.addEventListener('load', highlight);
})();
