// Native anchors preserve URL fragments, history, focus and reduced-motion behaviour.
export function initScroll() {
  const header = document.getElementById('header');
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  let scheduled = false;
  const update = () => {
    const offset = (header?.getBoundingClientRect().height ?? 0) + 48;
    let current = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) current = section.id;
    }
    links.forEach((link) => {
      const active = link.hash === '#' + current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}
