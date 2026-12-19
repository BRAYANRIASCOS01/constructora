import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import 'pannellum/build/pannellum.css';
import interior from './panoramas/suburban_field_01.jpg';
import trail from './panoramas/cloud_layers.jpg';
import entrance from './panoramas/rural_crossroads.jpg';
import './PanoramaDePrueba.css';

const scenes = [
  { id: 'interior', src: interior, source: 'https://polyhaven.com/a/suburban_field_01', credit: 'Jacopo Voltolina' },
  { id: 'trail', src: trail, source: 'https://polyhaven.com/a/cloud_layers', credit: 'Greg Zaal' },
  { id: 'entrance', src: entrance, source: 'https://polyhaven.com/a/rural_crossroads', credit: 'Sergej Majboroda' },
];

const sceneConfig = Object.fromEntries(scenes.map(({ id, src }) => [
  id,
  { panorama: src },
]));

function PanoramaMinimap({ map, label }) {
  const { image, viewBox, lots, lotId, caption } = map;

  return (
    <figure className="panorama-demo__minimap" aria-label={label}>
      <svg viewBox={viewBox} aria-hidden="true">
        <image href={image.src} width={image.width} height={image.height} preserveAspectRatio="none" />
        {lots.map(({ id, points }) => (
          <polygon key={id} points={points} data-lot-highlight={id === lotId || undefined} />
        ))}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function PanoramaDePrueba({ copy, entry, minimap, onDismiss }) {
  const dialog = useRef(null);
  const host = useRef(null);
  const viewerRef = useRef(null);
  const titleId = useId();
  const helpId = useId();
  const [sceneId, setSceneId] = useState(scenes[0].id);
  const [status, setStatus] = useState('opening');
  const scene = scenes.find(({ id }) => id === sceneId);
  const isLoading = status === 'opening' || status === 'loading';
  const { aerial, trigger } = entry;

  useLayoutEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => {
      modal.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [trigger]);

  useEffect(() => {
    let disposed = false;

    import('pannellum')
      .then(() => {
        if (disposed) return;
        const viewer = window.pannellum.viewer(host.current, {
          default: {
            firstScene: scenes[0].id,
            type: 'equirectangular',
            autoLoad: true,
            mouseZoom: false,
            showFullscreenCtrl: false,
            ignoreGPanoXMP: true,
            compass: false,
            escapeHTML: true,
            strings: { loadingLabel: copy.loading },
          },
          scenes: sceneConfig,
        });
        viewerRef.current = viewer;
        viewer.on('load', () => {
          if (!disposed) setStatus('ready');
        });
        viewer.on('error', () => {
          if (!disposed) setStatus('error');
        });
      })
      .catch(() => {
        if (!disposed) setStatus('error');
      });

    return () => {
      disposed = true;
      viewerRef.current?.destroy();
      viewerRef.current = null;
    };
  }, [copy.loading]);

  function chooseScene(id) {
    if (id === sceneId || isLoading) return;
    setSceneId(id);
    if (viewerRef.current) {
      setStatus('loading');
      viewerRef.current.loadScene(id);
    }
  }

  return (
    <dialog
      className="panorama-demo"
      ref={dialog}
      data-aerial-entry={Boolean(aerial) || undefined}
      aria-labelledby={titleId}
      onKeyDownCapture={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onDismiss();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div className="panorama-demo__header">
        <h2 id={titleId}>{copy.title}</h2>
        <button className="panorama-demo__close" type="button" aria-label={copy.close} onClick={onDismiss}>
          <FiX size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="panorama-demo__body">
        <p className="panorama-demo__notice">{copy.notice}</p>
        <div className="panorama-demo__scenes" role="group" aria-label={copy.viewpoints}>
          {scenes.map(({ id }) => (
            <button
              key={id}
              type="button"
              aria-pressed={sceneId === id}
              aria-disabled={isLoading || undefined}
              onClick={() => chooseScene(id)}
            >
              {copy.scenes[id]}
            </button>
          ))}
        </div>
        <div className="panorama-demo__stage" aria-busy={isLoading}>
          <div
            className="panorama-demo__viewer"
            ref={host}
            role="region"
            aria-label={copy.scenes[sceneId]}
            aria-describedby={helpId}
            aria-hidden={status === 'error' || undefined}
            inert={status === 'error' || undefined}
          />
          {status === 'error' && (
            <figure className="panorama-demo__fallback">
              <img src={scene.src} alt={copy.scenes[sceneId]} />
              <figcaption role="status">{copy.fallback}</figcaption>
            </figure>
          )}
          {status !== 'opening' && status !== 'error' && (
            <PanoramaMinimap map={minimap} label={copy.minimapLabel(minimap.caption)} />
          )}
          {aerial && (
            <div
              className="panorama-demo__arrival"
              data-finished={status !== 'opening' || undefined}
            >
              <svg viewBox={aerial.crop} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <image
                  href={aerial.image.src}
                  width={aerial.image.width}
                  height={aerial.image.height}
                />
                <polygon points={aerial.points} />
              </svg>
              {status === 'opening' && (
                <span className="panorama-demo__arrival-status" role="status">{copy.loading}</span>
              )}
            </div>
          )}
        </div>
        <div className="panorama-demo__footer">
          <p id={helpId}>{status === 'ready' ? copy.controls : ''}</p>
          <a href={scene.source} target="_blank" rel="noreferrer">{scene.credit} · Poly Haven</a>
        </div>
      </div>
    </dialog>
  );
}
