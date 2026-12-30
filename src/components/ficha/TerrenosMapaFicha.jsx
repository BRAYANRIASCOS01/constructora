import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/TerrenosMapaFicha.css';

const TILE = 256;
const MINZ = 7;
const MAXZ = 18;
const DEFAULT_CENTER = { lat: 26.64, lng: -81.76 };

function project(lat, lng, z) {
  const n = TILE * 2 ** z;
  const s = Math.sin((Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * n,
    y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n,
  };
}

function unproject(x, y, z) {
  const n = TILE * 2 ** z;
  return {
    lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI,
    lng: (x / n) * 360 - 180,
  };
}

function fitBounds(rows, width, height, pad) {
  if (!rows.length) return { ...DEFAULT_CENTER, z: 10 };
  if (rows.length === 1) return { lat: rows[0].lat, lng: rows[0].lng, z: 16 };
  const availableW = Math.max(50, width - pad.left - pad.right);
  const availableH = Math.max(50, height - pad.top - pad.bottom);
  let z = MAXZ;
  for (; z > MINZ; z--) {
    const pts = rows.map((l) => project(l.lat, l.lng, z));
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    if (Math.max(...xs) - Math.min(...xs) <= availableW && Math.max(...ys) - Math.min(...ys) <= availableH) {
      break;
    }
  }
  const pts = rows.map((l) => project(l.lat, l.lng, z));
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return {
    ...unproject((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, z),
    z,
  };
}

function clusterPoints(points, threshold = 38) {
  const groups = [];
  for (const p of points) {
    const existing = groups.find((g) => Math.hypot(p.x - g.x, p.y - g.y) < threshold);
    if (!existing) {
      groups.push({ x: p.x, y: p.y, items: [p] });
      continue;
    }
    existing.items.push(p);
    existing.x = existing.items.reduce((s, item) => s + item.x, 0) / existing.items.length;
    existing.y = existing.items.reduce((s, item) => s + item.y, 0) / existing.items.length;
  }
  return groups;
}

function PinIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg className="td-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6m0-6L10 14" />
      <path d="M20 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h6" />
    </svg>
  );
}

function FitIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6m0-10v2" />
    </svg>
  );
}

export default function TerrenosMapaFicha({ data, content }) {
  const { lands, cities } = data;
  const rootRef = useRef(null);
  const mapRef = useRef(null);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const loadedTilesRef = useRef(new Set());
  const timerRef = useRef(null);

  const [city, setCity] = useState('all');
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState({ center: DEFAULT_CENTER, z: 11 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dragging, setDragging] = useState(false);
  const [layer, setLayer] = useState('map');
  const [tileStatus, setTileStatus] = useState('loading');
  const [loadedKeys, setLoadedKeys] = useState(() => new Set());

  const visibleLands = useMemo(
    () => (city === 'all' ? lands : lands.filter((l) => l.city === city)),
    [city, lands]
  );

  const getPadding = useCallback((w) => {
    if (w > 650) {
      const panelWidth = panelRef.current?.offsetWidth || Math.min(354, w * 0.42);
      return { left: panelWidth + 44, right: 48, top: 70, bottom: 95 };
    }
    return { left: 42, right: 45, top: 48, bottom: 48 };
  }, []);

  const getAnchor = useCallback(
    (w, h) => {
      const pad = getPadding(w);
      return { x: (w + pad.left - pad.right) / 2, y: (h + pad.top - pad.bottom) / 2 };
    },
    [getPadding]
  );

  const fitRows = useCallback(
    (rows, nextSize = size) => {
      if (!nextSize.w || !nextSize.h) return;
      const fit = fitBounds(rows, nextSize.w, nextSize.h, getPadding(nextSize.w));
      setView({ center: { lat: fit.lat, lng: fit.lng }, z: fit.z });
    },
    [getPadding, size]
  );

  const visibleRef = useRef(visibleLands);
  useEffect(() => {
    visibleRef.current = visibleLands;
  }, [visibleLands]);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => {
      if (!el.isConnected) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      setSize({ w, h });
      const fit = fitBounds(visibleRef.current, w, h, getPadding(w));
      setView({ center: { lat: fit.lat, lng: fit.lng }, z: fit.z });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [getPadding]);

  const zoomAt = useCallback(
    (delta, at = null) => {
      setView((current) => {
        const nextZ = Math.max(MINZ, Math.min(MAXZ, current.z + delta));
        if (nextZ === current.z) return current;
        if (at && size.w && size.h) {
          const anchor = getAnchor(size.w, size.h);
          const cp = project(current.center.lat, current.center.lng, current.z);
          const originX = cp.x - anchor.x;
          const originY = cp.y - anchor.y;
          const before = unproject(originX + at.x, originY + at.y, current.z);
          const nextP = project(before.lat, before.lng, nextZ);
          return {
            center: unproject(nextP.x - at.x + anchor.x, nextP.y - at.y + anchor.y, nextZ),
            z: nextZ,
          };
        }
        return { ...current, z: nextZ };
      });
    },
    [getAnchor, size.h, size.w]
  );

  const shift = useCallback((dx, dy) => {
    setView((current) => {
      const p = project(current.center.lat, current.center.lng, current.z);
      return { ...current, center: unproject(p.x + dx, p.y + dy, current.z) };
    });
  }, []);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return undefined;
    function onWheel(event) {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(event.deltaY < 0 ? 1 : -1, { x: event.clientX - rect.left, y: event.clientY - rect.top });
    }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const anchor = size.w && size.h ? getAnchor(size.w, size.h) : { x: 0, y: 0 };
  const centerProjected = project(view.center.lat, view.center.lng, view.z);
  const origin = { x: centerProjected.x - anchor.x, y: centerProjected.y - anchor.y };

  const tiles = useMemo(() => {
    if (!size.w || !size.h) return [];
    const n = 2 ** view.z;
    const list = [];
    for (let y = Math.floor(origin.y / TILE); y <= Math.floor((origin.y + size.h) / TILE); y++) {
      if (y < 0 || y >= n) continue;
      for (let x = Math.floor(origin.x / TILE); x <= Math.floor((origin.x + size.w) / TILE); x++) {
        const key = `${layer}:${view.z}:${x}:${y}`;
        const wrapX = ((x % n) + n) % n;
        const src =
          layer === 'satellite'
            ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${view.z}/${y}/${wrapX}`
            : `https://tile.openstreetmap.org/${view.z}/${wrapX}/${y}.png`;
        list.push({
          key,
          left: x * TILE - origin.x,
          top: y * TILE - origin.y,
          src,
        });
      }
    }
    return list;
  }, [layer, origin.x, origin.y, size.h, size.w, view.z]);

  const hasVisibleLoadedTile = tiles.some((tile) => loadedKeys.has(tile.key));

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (hasVisibleLoadedTile || !tiles.length) return undefined;
    timerRef.current = setTimeout(() => {
      if (!tiles.some((tile) => loadedTilesRef.current.has(tile.key))) {
        setTileStatus('offline');
      }
    }, 2400);
    return () => clearTimeout(timerRef.current);
  }, [hasVisibleLoadedTile, tiles]);

  const clusters = useMemo(() => {
    if (!size.w || !size.h) return [];
    const points = visibleLands.map((l) => {
      const p = project(l.lat, l.lng, view.z);
      return { x: p.x - origin.x, y: p.y - origin.y, l };
    });
    return clusterPoints(points, 38).filter(
      (g) => g.x >= -35 && g.x <= size.w + 35 && g.y >= -35 && g.y <= size.h + 35
    );
  }, [origin.x, origin.y, size.h, size.w, view.z, visibleLands]);

  const activeLand = selected !== null ? lands[selected] : null;
  const activeCluster = !dragging
    ? clusters.find((g) => g.items.length === 1 && g.items[0].l.i === selected)
    : null;
  const showPopup =
    activeCluster &&
    activeCluster.x > 100 &&
    activeCluster.x < size.w - 100 &&
    activeCluster.y > 95;

  function handleCityFilter(nextCity) {
    setCity(nextCity);
    const nextRows = nextCity === 'all' ? lands : lands.filter((l) => l.city === nextCity);
    if (!nextRows.some((l) => l.i === selected)) {
      setSelected(nextRows[0]?.i ?? null);
    }
    fitRows(nextRows);
  }

  function handleSelectLand(index, focus) {
    setSelected(index);
    const land = lands[index];
    if (focus && land && visibleLands.some((row) => row.i === index)) {
      setView((current) => ({
        center: { lat: land.lat, lng: land.lng },
        z: Math.max(current.z, 15),
      }));
      if ((rootRef.current?.clientWidth || 0) <= 650) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        mapRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'nearest' });
      }
    }
  }

  function handleClusterClick(group) {
    if (!size.w || !size.h) return;
    const fit = fitBounds(
      group.items.map((p) => p.l),
      size.w,
      size.h,
      getPadding(size.w)
    );
    setView((current) => ({
      center: { lat: fit.lat, lng: fit.lng },
      z: Math.min(MAXZ, Math.max(current.z + 1, fit.z)),
    }));
  }

  function handlePointerDown(event) {
    if (event.button !== 0 || event.target.closest('button, a, .td-map-ui, .td-map-caption')) return;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      center: project(view.center.lat, view.center.lng, view.z),
      z: view.z,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag) return;
    const nextCenter = unproject(
      drag.center.x - (event.clientX - drag.x),
      drag.center.y - (event.clientY - drag.y),
      drag.z
    );
    setView({ center: nextCenter, z: drag.z });
  }

  function handlePointerEnd() {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
  }

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    const actions = {
      ArrowLeft: () => shift(-50, 0),
      ArrowRight: () => shift(50, 0),
      ArrowUp: () => shift(0, -50),
      ArrowDown: () => shift(0, 50),
      '+': () => zoomAt(1),
      '=': () => zoomAt(1),
      '-': () => zoomAt(-1),
      Home: () => fitRows(visibleLands),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  const cityCounts = useMemo(() => {
    const map = {};
    for (const c of cities) {
      map[c] = lands.filter((l) => l.city === c).length;
    }
    return map;
  }, [cities, lands]);

  return (
    <div className="td-terrenos" ref={rootRef}>
      <div className="td-shell">
        <div
          className={`td-map-box${dragging ? ' td-dragging' : ''}`}
          data-layer={layer}
          ref={mapRef}
          role="region"
          tabIndex={0}
          aria-label={content.mapAriaLabel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
        >
          <div className="td-map-base" aria-hidden="true" />
          <div className="td-tiles" aria-hidden="true">
            {tiles.map((tile) => (
              <img
                key={tile.key}
                className="td-map-tile"
                src={tile.src}
                alt=""
                draggable={false}
                style={{ left: `${tile.left}px`, top: `${tile.top}px` }}
                onLoad={() => {
                  loadedTilesRef.current.add(tile.key);
                  setTileStatus('loaded');
                  setLoadedKeys((prev) => {
                    if (prev.has(tile.key)) return prev;
                    const next = new Set(prev);
                    next.add(tile.key);
                    return next;
                  });
                }}
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden';
                }}
              />
            ))}
          </div>

          <div className="td-markers">
            {clusters.map((group) => {
              const isCluster = group.items.length > 1;
              const isActive = group.items.some((p) => p.l.i === selected);
              if (isCluster) {
                const count = group.items.length;
                return (
                  <button
                    key={group.items.map((p) => p.l.i).join('-')}
                    type="button"
                    className={`td-marker td-cluster${isActive ? ' td-active' : ''}`}
                    style={{ left: `${group.x}px`, top: `${group.y}px` }}
                    title={content.clusterTitle.replace('{count}', count)}
                    aria-label={content.clusterAria.replace('{count}', count)}
                    onClick={() => handleClusterClick(group)}
                  >
                    {count}
                  </button>
                );
              }
              const land = group.items[0].l;
              return (
                <button
                  key={land.i}
                  type="button"
                  className={`td-marker${isActive ? ' td-active' : ''}`}
                  style={{ left: `${group.x}px`, top: `${group.y}px` }}
                  title={`${land.address}, ${land.city}`}
                  aria-label={`${land.address}, ${land.city}`}
                  aria-pressed={isActive}
                  onClick={() => handleSelectLand(land.i, false)}
                >
                  {land.i + 1}
                </button>
              );
            })}
          </div>

          {showPopup && (
            <div
              className="td-map-pop"
              style={{ left: `${activeCluster.x}px`, top: `${activeCluster.y - 20}px` }}
            >
              <strong>{activeCluster.items[0].l.address}</strong>
              <span>{`${activeCluster.items[0].l.city}, ${content.regionSuffix}`}</span>
            </div>
          )}

          {!hasVisibleLoadedTile && (
            <div className="td-map-status" role="status">
              {tileStatus === 'offline' ? content.offlineMap : content.loadingMap}
            </div>
          )}

          <div className="td-map-ui">
            <button
              type="button"
              className="td-map-layer"
              aria-pressed={layer === 'satellite'}
              aria-label={content.layerSwitchAria}
              onClick={() => {
                setTileStatus('loading');
                setLayer((current) => (current === 'map' ? 'satellite' : 'map'));
              }}
            >
              {layer === 'map' ? content.layerSatellite : content.layerMap}
            </button>
            <div className="td-map-zoom">
              <button type="button" aria-label={content.zoomIn} onClick={() => zoomAt(1)}>
                +
              </button>
              <button type="button" aria-label={content.zoomOut} onClick={() => zoomAt(-1)}>
                −
              </button>
            </div>
            <button
              type="button"
              className="td-map-fit"
              aria-label={content.fitAll}
              title={content.fitAllTitle}
              onClick={() => fitRows(visibleLands)}
            >
              <FitIcon />
            </button>
          </div>

          <div className="td-map-caption">
            {layer === 'satellite' ? (
              <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">
                © Esri · Maxar · Earthstar Geographics
              </a>
            ) : (
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                © OpenStreetMap
              </a>
            )}
          </div>
        </div>

        <aside className="td-immersive" ref={panelRef}>
          <div className="td-eyebrow">{content.eyebrow}</div>
          <h2>{content.title}</h2>
          <p>{content.subtitle}</p>
          <div className="td-filters" role="group" aria-label={content.filterLabel}>
            <button type="button" aria-pressed={city === 'all'} onClick={() => handleCityFilter('all')}>
              {content.filterAll}
            </button>
            {cities.map((c) => (
              <button key={c} type="button" aria-pressed={city === c} onClick={() => handleCityFilter(c)}>
                {`${c} · ${cityCounts[c]}`}
              </button>
            ))}
          </div>

          <div className="td-directory-scroll">
            {visibleLands.length === 0 ? (
              <p className="td-no-results">{content.noResults}</p>
            ) : (
              cities
                .filter((c) => visibleLands.some((l) => l.city === c))
                .map((c) => {
                  const group = visibleLands.filter((l) => l.city === c);
                  return (
                    <div key={c}>
                      <div className="td-group-label">
                        <span>{c}</span>
                        <span>{group.length}</span>
                      </div>
                      {group.map((land) => (
                        <button
                          key={land.i}
                          type="button"
                          className="td-land-row"
                          aria-pressed={selected === land.i}
                          onClick={() => handleSelectLand(land.i, true)}
                        >
                          <span className="td-row-pin">
                            <PinIcon />
                          </span>
                          <span className="td-land-txt">
                            <strong>{land.address}</strong>
                            <small>{`${land.city}, FL ${land.zip}`}</small>
                          </span>
                          <ArrowIcon />
                        </button>
                      ))}
                    </div>
                  );
                })
            )}
          </div>
        </aside>

        {activeLand && (
          <div className="td-float">
            <div>
              <div className="td-eyebrow">{content.selectedEyebrow}</div>
              <h3>{activeLand.address}</h3>
              <p>{`${activeLand.city}, ${content.regionSuffix}`}</p>
            </div>
            <a
              className="td-selected-url"
              href={activeLand.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.viewMaps} <ExternalIcon />
            </a>
          </div>
        )}
      </div>

      <div className="td-foot">
        <InfoIcon />
        <span>{content.footnote}</span>
      </div>
    </div>
  );
}
