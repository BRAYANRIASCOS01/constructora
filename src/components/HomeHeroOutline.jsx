import { useLayoutEffect, useRef } from 'react';

function drawFrame(width, height, logoStart, logoEnd, compact, mobile, expanded) {
  const edge = 0.5;
  const radius = mobile ? 19 : 27;
  const depth = expanded * (mobile ? 40 : 46);
  const lower = edge + depth;
  const flatEnd = Math.min(width - radius - 28, logoStart + logoEnd - 12);
  const upperEnd = Math.min(width - radius, logoStart + logoEnd + 46);
  const bend = flatEnd + (upperEnd - flatEnd) * 0.56;
  const rise = 'C ' + bend + ' ' + lower + ' ' + bend + ' ' + edge + ' ' + upperEnd + ' ' + edge;

  let top;
  if (compact) {
    const left = Math.min(flatEnd, Math.max(radius, logoStart + 17));
    top = 'M .5 ' + (radius + depth) + ' Q .5 ' + lower + ' ' + left + ' ' + lower + ' H ' + flatEnd + ' ' + rise;
  } else {
    const left = Math.max(radius, logoStart - 33);
    const flatStart = logoStart + 40;
    top = 'M .5 ' + radius + ' Q .5 .5 ' + radius + ' .5 H ' + left
      + ' C ' + (logoStart + 2) + ' .5 ' + (logoStart + 4) + ' ' + lower + ' ' + flatStart + ' ' + lower
      + ' H ' + flatEnd + ' ' + rise;
  }

  const right = width - 0.5;
  const bottom = height - 0.5;
  const frame = [
    top,
    'H ' + (width - radius) + ' Q ' + right + ' .5 ' + right + ' ' + radius,
    'V ' + (height - radius) + ' Q ' + right + ' ' + bottom + ' ' + (width - radius) + ' ' + bottom,
    'H ' + radius + ' Q .5 ' + bottom + ' .5 ' + (height - radius) + ' Z',
  ].join(' ');

  const accentThickness = expanded * 1.35;
  const accent = [
    'M ' + (flatEnd - 30) + ' ' + lower + ' H ' + flatEnd + ' ' + rise,
    'H ' + Math.min(width - radius, upperEnd + 32),
    'L ' + upperEnd + ' ' + (edge + accentThickness),
    'C ' + bend + ' ' + (edge + accentThickness) + ' ' + bend + ' ' + (lower + accentThickness)
      + ' ' + flatEnd + ' ' + (lower + accentThickness) + ' Z',
  ].join(' ');

  return { frame, accent };
}

export default function HomeHeroOutline({ compact = false, mobile = false, reducedMotion }) {
  const outlineRef = useRef(null);
  const frameRef = useRef(null);
  const accentRef = useRef(null);

  useLayoutEffect(() => {
    const outline = outlineRef.current;
    const header = document.getElementById('header');
    const cluster = header?.querySelector('.header__container');
    if (!cluster) return;

    const frame = frameRef.current;
    const accent = accentRef.current;
    let expanded = window.scrollY >= 16 ? 0 : 1;
    let target = expanded;
    let animationFrame = 0;
    let width, height, logoStart, logoEnd;

    function draw() {
      if (!width || !height) return;
      const paths = drawFrame(width, height, logoStart, logoEnd, compact, mobile, expanded);
      frame.setAttribute('d', paths.frame);
      accent.setAttribute('d', paths.accent);
    }

    function measure() {
      const bounds = outline.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      logoStart = cluster.getBoundingClientRect().left - bounds.left;
      logoEnd = parseFloat(getComputedStyle(header).getPropertyValue('--brand-end'));
      outline.setAttribute('viewBox', [0, 0, width, height].join(' '));
      draw();
    }

    function onScroll() {
      const next = window.scrollY >= 16 ? 0 : window.scrollY <= 4 ? 1 : target;
      if (next === target) return;
      target = next;
      cancelAnimationFrame(animationFrame);
      if (reducedMotion) {
        expanded = target;
        draw();
        return;
      }

      const from = expanded;
      const start = performance.now();
      function animate(now) {
        const time = Math.min(1, Math.max(0, (now - start) / 280));
        const eased = time * time * (3 - 2 * time);
        expanded = from + (target - from) * eased;
        draw();
        if (time < 1) animationFrame = requestAnimationFrame(animate);
      }
      animationFrame = requestAnimationFrame(animate);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outline);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
    };
  }, [compact, mobile, reducedMotion]);

  return (
    <svg ref={outlineRef} className="home-hero__outline" aria-hidden="true" focusable="false">
      <path ref={frameRef} className="home-hero__outline-frame" />
      <path ref={accentRef} className="home-hero__outline-accent" />
    </svg>
  );
}
