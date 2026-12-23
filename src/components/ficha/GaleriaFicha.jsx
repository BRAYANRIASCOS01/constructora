import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getNavigationMarker } from '../../utils/navigation';
import VisorFicha from './VisorFicha';
import '../../styles/GaleriaFicha.css';

const motionDuration = 480;
const motionEasing = 'cubic-bezier(.22,.61,.36,1)';

function wrap(index, count) {
  return (index % count + count) % count;
}

function imageSource(image) {
  return typeof image === 'string' ? image : image.src;
}

function imageLabel(template, index, count) {
  return template.replace('{number}', index + 1).replace('{count}', count);
}

function GalleryCounter({ selected, count, ui, className }) {
  const format = (number) => String(number).padStart(2, '0');
  return (
    <span className={className} aria-live="polite" aria-atomic="true" aria-label={imageLabel(ui.imagePosition, selected, count)}>
      {format(selected + 1)} <span aria-hidden="true">/</span> {format(count)}
    </span>
  );
}

function snapshotGallery(visual) {
  const bounds = visual.getBoundingClientRect();
  return {
    width: bounds.width,
    items: Array.from(visual.querySelectorAll('.ga-shot'), (button) => {
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return {
        index: Number(button.dataset.imageIndex),
        center: button.dataset.position === 'center',
        src: button.querySelector('img').src,
        left: rect.left - bounds.left,
        top: rect.top - bounds.top,
        width: rect.width,
        height: rect.height,
        opacity: Number(style.opacity),
        radius: style.borderRadius,
      };
    }),
  };
}

function geometry(photo) {
  return {
    left: `${photo.left}px`,
    top: `${photo.top}px`,
    width: `${photo.width}px`,
    height: `${photo.height}px`,
    opacity: photo.opacity,
  };
}

function stopMotion(motionRef) {
  const motion = motionRef.current;
  if (!motion) return;
  motionRef.current = null;
  motion.animations.forEach((animation) => animation.cancel());
  motion.layer.replaceChildren();
  motion.layer.hidden = true;
  motion.row.style.opacity = '';
}

function animateGallery(visual, layer, before, direction, motionRef) {
  const row = visual.querySelector('.ga-immersive');
  if (!row.animate || !before.width) return;

  const after = snapshotGallery(visual);
  const previous = new Map(before.items.map((photo) => [photo.index, photo]));
  const incoming = new Map(after.items.map((photo) => [photo.index, photo]));
  const distance = before.width * .58;
  const motion = { row, layer, animations: [] };
  motionRef.current = motion;
  layer.hidden = false;
  row.style.opacity = '0';

  function animatePhoto(photo, from, to, zIndex) {
    const image = document.createElement('img');
    image.src = photo.src;
    image.alt = '';
    image.style.borderRadius = photo.radius;
    image.style.zIndex = String(zIndex);
    Object.assign(image.style, geometry(from));
    layer.append(image);
    const animation = image.animate([geometry(from), geometry(to)], {
      duration: motionDuration,
      easing: motionEasing,
      fill: 'both',
    });
    motion.animations.push(animation);
  }

  after.items.forEach((photo) => {
    const from = previous.get(photo.index) || { ...photo, left: photo.left + direction * distance };
    animatePhoto(photo, from, photo, photo.center ? 5 : 3);
  });

  before.items.filter((photo) => !incoming.has(photo.index)).forEach((photo) => {
    animatePhoto(photo, photo, { ...photo, left: photo.left - direction * distance }, 2);
  });

  Promise.allSettled(motion.animations.map((animation) => animation.finished)).then(() => {
    if (motionRef.current === motion) stopMotion(motionRef);
  });
}

export default function GaleriaFicha({ data, content, ui, name }) {
  const [selection, setSelection] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const stageRef = useRef(null);
  const visualRef = useRef(null);
  const motionLayerRef = useRef(null);
  const motionRef = useRef(null);
  const pendingMotion = useRef(null);
  const railRef = useRef(null);
  const touchStart = useRef(null);
  const suppressClickUntil = useRef(0);
  const reducedMotion = useReducedMotion();
  const images = data.images || [];
  const count = images.length;
  const selected = count ? wrap(selection, count) : 0;
  const photoAlt = (index) => imageLabel(content.imageAlt || ui.imagePosition, index, count);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const section = stage.closest('.ficha-section');
    const heading = section.querySelector('.ficha-section__heading');
    const controls = stage.querySelector('.ga-controls');
    const nav = stage.closest('.ficha-shell')?.querySelector('.ficha-nav-wrap');

    function fitGallery() {
      if (!stage.isConnected) return;

      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const navigationBottom = nav ? (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight + 12 : 0;
      const clearance = Math.max(getNavigationMarker(), navigationBottom);
      const headingSpace = stage.getBoundingClientRect().top - section.getBoundingClientRect().top;
      const controlsGap = parseFloat(getComputedStyle(controls).marginTop) || 0;
      const available = Math.max(112, Math.floor(viewportHeight - clearance - headingSpace - controls.offsetHeight - controlsGap - 12));
      const budget = `${available}px`;
      if (stage.style.getPropertyValue('--ga-budget') !== budget) {
        stopMotion(motionRef);
        stage.style.setProperty('--ga-budget', budget);
      }
    }

    fitGallery();
    const observer = new ResizeObserver(fitGallery);
    if (heading) observer.observe(heading);
    if (nav) observer.observe(nav);
    observer.observe(controls);
    window.addEventListener('resize', fitGallery);
    window.visualViewport?.addEventListener('resize', fitGallery);
    document.fonts?.ready.then(fitGallery);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fitGallery);
      window.visualViewport?.removeEventListener('resize', fitGallery);
    };
  }, [count]);

  useLayoutEffect(() => {
    const pending = pendingMotion.current;
    pendingMotion.current = null;
    if (pending && !reducedMotion) {
      animateGallery(visualRef.current, motionLayerRef.current, pending.before, pending.direction, motionRef);
    }
    if (reducedMotion) stopMotion(motionRef);
  }, [selected, reducedMotion]);

  useLayoutEffect(() => () => stopMotion(motionRef), []);

  useLayoutEffect(() => {
    const rail = railRef.current;
    const thumbnail = rail?.children[selected];
    if (!expanded || !thumbnail) return;

    const bounds = rail.getBoundingClientRect();
    const active = thumbnail.getBoundingClientRect();
    if (active.left < bounds.left || active.right > bounds.right) {
      rail.scrollLeft += active.left - bounds.left - (bounds.width - active.width) / 2;
    }
  }, [expanded, selected]);

  function transitionTo(index, direction) {
    if (count < 2) return;
    const next = wrap(index, count);
    if (next === selected) return;

    stopMotion(motionRef);
    if (!reducedMotion) {
      const forward = wrap(next - selected, count);
      const backward = wrap(selected - next, count);
      pendingMotion.current = {
        before: snapshotGallery(visualRef.current),
        direction: direction || (forward <= backward ? 1 : -1),
      };
    }
    setSelection(next);
  }

  function move(direction) {
    transitionTo(selected + direction, direction);
  }

  function moveViewer(direction) {
    if (count > 1) setSelection((current) => wrap(current + direction, count));
  }

  function openViewer() {
    stopMotion(motionRef);
    setExpanded(true);
  }

  function handleKeys(event, onMove) {
    if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    onMove(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function startSwipe(event) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function endSwipe(event, onMove, suppressClick = false) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || count < 2) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      if (suppressClick) suppressClickUntil.current = performance.now() + 350;
      onMove(dx < 0 ? 1 : -1);
    }
  }

  function renderShot(index, position) {
    const center = position === 'center';
    const direction = position === 'previous' ? -1 : 1;
    const Icon = center ? FiMaximize2 : direction < 0 ? FiChevronLeft : FiChevronRight;

    return (
      <button
        type="button"
        className="ga-shot"
        data-image-index={index}
        data-position={position}
        aria-label={imageLabel(center ? ui.expandImage : ui.selectImage, index, count)}
        aria-haspopup={center ? 'dialog' : undefined}
        onClick={center ? openViewer : () => transitionTo(index, direction)}
      >
        <img src={imageSource(images[index])} alt={photoAlt(index)} loading="lazy" decoding="async" draggable={false} />
        <span className="ga-icon" aria-hidden="true"><Icon /></span>
      </button>
    );
  }

  return (
    <>
      {count > 0 && (
        <div className="ficha-gallery" ref={stageRef} onKeyDown={(event) => handleKeys(event, move)}>
          <div
            className="ga-visual"
            ref={visualRef}
            onTouchStart={startSwipe}
            onTouchEnd={(event) => endSwipe(event, move, true)}
            onTouchCancel={() => { touchStart.current = null; }}
            onClickCapture={(event) => {
              if (performance.now() < suppressClickUntil.current) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
          >
            <div className="ga-immersive" data-single={count === 1} data-pair={count === 2}>
              {count > 2 && renderShot(wrap(selected - 1, count), 'previous')}
              {renderShot(selected, 'center')}
              {count > 1 && renderShot(wrap(selected + 1, count), 'next')}
            </div>
            <div className="ga-motion-layer" ref={motionLayerRef} aria-hidden="true" hidden />
          </div>
          <div className="ga-controls" data-single={count === 1}>
            <div className="ga-step-group">
              {count > 1 && (
                <button type="button" className="ga-arrow" aria-label={ui.previous} onClick={() => move(-1)}><FiArrowLeft aria-hidden="true" /></button>
              )}
              <GalleryCounter selected={selected} count={count} ui={ui} className="ga-counter" />
              {count > 1 && (
                <button type="button" className="ga-arrow" aria-label={ui.next} onClick={() => move(1)}><FiArrowRight aria-hidden="true" /></button>
              )}
            </div>
            {count > 1 && (
              <div className="ga-dots" role="group" aria-label={ui.selectPhoto}>
                {images.map((image, index) => (
                  <button
                    key={imageSource(image)}
                    type="button"
                    aria-label={imageLabel(ui.imagePosition, index, count)}
                    aria-current={selected === index ? 'true' : undefined}
                    onClick={() => transitionTo(index)}
                  />
                ))}
              </div>
            )}
            <button className="ga-full" type="button" aria-label={ui.openImage} aria-haspopup="dialog" onClick={openViewer}>
              <span className="ga-full-text">{ui.openImage}</span><FiMaximize2 aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      {data.videoId && (
        <div className="ficha-progress">
          <div>
            <h3>{ui.progress}</h3>
            <p>{content.progressDate}</p>
            <a href={'https://www.youtube.com/watch?v=' + data.videoId} target="_blank" rel="noopener noreferrer">
              {ui.youtube} <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <div className="ficha-progress__video">
            <iframe
              src={'https://www.youtube.com/embed/' + data.videoId}
              title={content.videoTitle}
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
      {expanded && count > 0 && (
        <VisorFicha
          title={name}
          closeLabel={ui.close}
          className="ga-modal"
          closeOnBackdrop={false}
          headerContent={<GalleryCounter selected={selected} count={count} ui={ui} className="ga-modal-count" />}
          onClose={() => setExpanded(false)}
          onKeyDown={(event) => handleKeys(event, moveViewer)}
        >
          <div className="ga-view-body" data-single={count === 1}>
            {count > 1 && (
              <button type="button" className="ga-view-arrow ga-view-prev" aria-label={ui.previous} onClick={() => moveViewer(-1)}><FiArrowLeft aria-hidden="true" /></button>
            )}
            <figure
              className="ga-view-main"
              onTouchStart={startSwipe}
              onTouchEnd={(event) => endSwipe(event, moveViewer)}
              onTouchCancel={() => { touchStart.current = null; }}
            >
              <img src={imageSource(images[selected])} alt={photoAlt(selected)} draggable={false} />
            </figure>
            {count > 1 && (
              <button type="button" className="ga-view-arrow ga-view-next" aria-label={ui.next} onClick={() => moveViewer(1)}><FiArrowRight aria-hidden="true" /></button>
            )}
          </div>
          {count > 1 && (
            <div className="ga-view-rail" ref={railRef} role="group" aria-label={ui.galleryThumbnails}>
              {images.map((image, index) => (
                <button
                  key={imageSource(image)}
                  type="button"
                  aria-pressed={selected === index}
                  aria-label={imageLabel(ui.imagePosition, index, count)}
                  onClick={() => setSelection(index)}
                >
                  <img src={image.thumbnail || imageSource(image)} alt="" loading="lazy" decoding="async" draggable={false} />
                </button>
              ))}
            </div>
          )}
        </VisorFicha>
      )}
    </>
  );
}
