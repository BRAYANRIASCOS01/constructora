function getTouchPair(event, viewport) {
  const touches = Array.from(event.touches).filter((touch) => viewport.contains(touch.target));
  return touches.length === 2 ? touches : null;
}

function measurePair([first, second], viewport) {
  const { left, top } = viewport.getBoundingClientRect();
  return {
    distance: Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
    x: (first.clientX + second.clientX) / 2 - left,
    y: (first.clientY + second.clientY) / 2 - top,
  };
}

export function bindMapPinchZoom(viewport, { getZoom, minZoom, maxZoom, onZoom }) {
  let gesture = null;
  let pinched = false;

  function start(event) {
    const pair = getTouchPair(event, viewport);
    if (!pair || !event.cancelable) return;

    const { distance, x, y } = measurePair(pair, viewport);
    if (!distance) return;

    event.preventDefault();
    pinched = true;
    gesture = {
      distance,
      zoom: getZoom(),
      anchorX: (viewport.scrollLeft + x) / viewport.scrollWidth,
      anchorY: (viewport.scrollTop + y) / viewport.scrollHeight,
    };
  }

  function move(event) {
    if (!pinched) return;
    if (event.cancelable) event.preventDefault();

    const pair = getTouchPair(event, viewport);
    if (!gesture || !pair) return;

    const { distance, x, y } = measurePair(pair, viewport);
    const percent = Math.round(100 * gesture.zoom * distance / gesture.distance);
    const zoom = Math.min(maxZoom, Math.max(minZoom, percent / 100));
    onZoom(zoom, [gesture.anchorX, gesture.anchorY, x, y]);
  }

  function end(event) {
    if (pinched && event.cancelable) event.preventDefault();
    gesture = null;
    pinched = event.type !== 'touchcancel' && pinched && Array.from(event.touches)
      .some((touch) => viewport.contains(touch.target));
  }

  const listeners = { touchstart: start, touchmove: move, touchend: end, touchcancel: end };
  for (const [name, listener] of Object.entries(listeners)) {
    viewport.addEventListener(name, listener, { passive: false });
  }
  return () => {
    for (const [name, listener] of Object.entries(listeners)) {
      viewport.removeEventListener(name, listener);
    }
  };
}
