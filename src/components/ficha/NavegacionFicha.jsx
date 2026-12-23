import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

function bridgePath(width, height) {
  const inset = Math.min(27, width * 0.06);
  const radius = 10;
  const bottom = height - 0.5;
  const side = width - inset;

  return [
    'M 0 0 H', width,
    'C', width - inset * 0.25, 0, side, 3, side, 10,
    'V', height - radius,
    'Q', side, bottom, side - radius, bottom,
    'H', inset + radius,
    'Q', inset, bottom, inset, height - radius,
    'V 10',
    'C', inset, 3, inset * 0.25, 0, 0, 0,
    'Z',
  ].join(' ');
}

function revealActiveLink(nav) {
  const active = nav.querySelector('[aria-current="location"]');
  if (!active || nav.scrollWidth <= nav.clientWidth) return;

  const start = active.offsetLeft;
  const end = start + active.offsetWidth;
  if (start < nav.scrollLeft) nav.scrollLeft = start;
  if (end > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = end - nav.clientWidth;
}

export default function NavegacionFicha({ items, activeSection, label }) {
  const anchorRef = useRef(null);
  const barRef = useRef(null);
  const navRef = useRef(null);
  const bridgeRef = useRef(null);
  const pathRef = useRef(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const bar = barRef.current;
    const nav = navRef.current;
    const header = bar.closest('.ficha-page')?.querySelector('.header__outline');
    let frame = 0;
    let docked = false;

    function updateDock() {
      const headerBottom = header?.getBoundingClientRect().bottom;
      const top = Math.max(0, (headerBottom ?? 68) - 0.5);
      const nextDocked = anchor.getBoundingClientRect().top <= top;

      bar.style.setProperty('--ficha-nav-top', top + 'px');
      if (nextDocked !== docked) {
        docked = nextDocked;
        bar.toggleAttribute('data-docked', docked);
        revealActiveLink(nav);
      }
    }

    function updateSize() {
      const width = bar.clientWidth;
      const height = bar.clientHeight;
      if (!width || !height) return;

      bridgeRef.current.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      pathRef.current.setAttribute('d', bridgePath(width, height));
      updateDock();
      revealActiveLink(nav);
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateDock);
    }

    updateSize();
    const observer = new ResizeObserver((entries) => {
      if (entries.some(({ target }) => target === bar)) updateSize();
      else updateDock();
    });
    observer.observe(bar);
    if (header) observer.observe(header);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    revealActiveLink(navRef.current);
  }, [activeSection, label]);

  return (
    <>
      <div className="ficha-nav-anchor" ref={anchorRef} aria-hidden="true" />
      <div className="ficha-nav-wrap" ref={barRef}>
        <svg className="ficha-nav-bridge" ref={bridgeRef} aria-hidden="true"><path ref={pathRef} /></svg>
        <nav ref={navRef} className="ficha-nav" aria-label={label}>
          {items.map(({ id, name }) => (
            <Link key={id} to={'#' + id} aria-current={activeSection === id ? 'location' : undefined}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
