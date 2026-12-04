import { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/AnnouncementModal.css';
import logo from '../assets/LOGO.png';

const relieves = [
  {
    esquina: 'top-left',
    viewBox: '0 0 340 168',
    capas: [
      'M0 0H340C288 15 249 50 214 64C167 83 127 67 86 87C46 107 19 138 0 168Z',
      'M0 0H299C252 13 223 43 182 55C141 67 119 54 77 74C45 89 20 120 0 153Z',
      'M0 0H254C207 13 189 35 147 47C112 57 93 51 59 67C30 80 13 109 0 130Z',
      'M0 0H193C155 12 131 36 92 46C56 56 30 63 0 87Z',
    ],
    lineas: [
      'M0 22C23 10 40 30 62 20C81 12 86 0 111 0',
      'M0 43C29 32 45 41 73 31C95 23 106 7 131 0',
      'M0 55C22 45 46 52 78 40C108 28 122 8 153 0',
      'M0 66C30 49 46 60 85 46C120 34 140 10 171 0',
      'M0 91C46 55 83 51 123 53C156 55 175 68 214 57C257 45 280 13 328 6',
      'M0 109C45 63 81 55 122 55C165 56 186 73 230 62C268 52 299 22 339 14',
      'M0 74C30 55 71 59 111 43C145 30 163 10 192 0',
    ],
  },
  {
    esquina: 'bottom-left',
    viewBox: '0 0 340 150',
    capas: [
      'M0 22C55 22 79 56 113 79C175 119 246 103 340 150H0Z',
      'M0 36C46 38 72 71 109 94C163 128 231 111 302 150H0Z',
      'M0 53C40 52 71 87 111 110C154 133 207 128 269 150H0Z',
      'M0 91C40 87 78 113 122 131C155 145 188 149 226 150H0Z',
    ],
    lineas: [
      'M0 22C48 23 76 56 116 80C166 111 224 105 332 148',
      'M0 28C50 30 74 62 116 85C164 112 228 110 316 148',
      'M0 34C46 37 75 68 115 91C160 117 225 119 304 148',
      'M0 42C45 45 69 73 109 97C153 122 211 121 290 150',
      'M0 48C43 52 71 80 111 102C155 126 202 126 275 150',
      'M0 62C49 60 73 92 115 114C156 136 198 136 257 150',
      'M0 91C40 87 78 113 122 131C155 145 188 149 226 150',
    ],
  },
  {
    esquina: 'bottom-right',
    viewBox: '0 0 350 180',
    capas: [
      'M0 180C76 155 120 137 188 131C247 125 292 106 321 65C336 44 344 18 350 0V180Z',
      'M41 180C107 156 147 146 205 139C256 132 296 116 327 77C340 60 345 43 350 29V180Z',
      'M79 180C132 159 177 153 227 145C284 135 323 110 350 74V180Z',
      'M137 180C188 172 227 156 264 139C300 122 325 116 350 122V180Z',
    ],
    lineas: [
      'M2 180C78 155 123 137 190 132C253 127 293 107 324 64C337 45 346 21 350 4',
      'M20 180C89 158 130 143 194 136C251 130 300 111 330 72C340 57 346 38 350 24',
      'M41 180C104 157 149 147 206 141C266 133 307 115 335 80C342 70 345 56 350 46',
      'M56 180C121 158 157 151 216 145C271 137 317 120 341 91C345 87 348 82 350 78',
      'M76 180C135 160 179 155 228 148C284 139 315 121 350 96',
      'M95 180C148 163 184 158 234 151C290 143 325 128 350 111',
      'M137 180C188 172 227 156 264 139C300 122 325 116 350 122',
    ],
  },
];

const AnnouncementModal = ({
  isOpen,
  onClose,
  title = '¡Bienvenido a Construct!',
  message = 'Descubre nuestros proyectos inmobiliarios de alta calidad',
  label,
  imageUrl = null,
  imageAlt = 'Anuncio',
  showLogo = true,
  autoClose = false,
  autoCloseTime = 5000,
  showCloseButton = true,
  closeLabel = 'Cerrar anuncio',
  showOverlay = true,
  animation = 'fadeIn',
  size = 'medium',
  children,
}) => {
  const dialogRef = useRef(null);
  const closeTimer = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = useCallback(() => {
    if (closeTimer.current !== null) return;

    setIsClosing(true);
    const duration = size === 'wide' ? 200 : 300;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      dialogRef.current?.close();
      setIsClosing(false);
      onClose();
    }, reduceMotion ? 0 : duration);
  }, [onClose, size]);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    setIsClosing(false);
    dialog.showModal();

    return () => {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
      dialog.close();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !autoClose) return;

    const timer = setTimeout(handleClose, autoCloseTime);
    return () => clearTimeout(timer);
  }, [isOpen, autoClose, autoCloseTime, handleClose]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className={`announcement-modal-overlay announcement-modal-overlay--${size} ${showOverlay ? 'with-overlay' : ''} ${isClosing ? 'closing' : ''}`}
      aria-label={label || title || imageAlt}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (showOverlay && event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={`announcement-modal modal-${size} modal-${animation} ${isClosing ? 'closing' : ''}`}>
        {size === 'wide' && relieves.map(({ esquina, viewBox, capas, lineas }) => (
          <svg key={esquina} className={`announcement-ornament announcement-ornament--${esquina}`} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <g className="announcement-terrain-fill">
              {capas.map((curva) => <path key={curva} d={curva} />)}
            </g>
            <g className="announcement-terrain-contours">
              {lineas.map((curva) => <path key={curva} d={curva} />)}
            </g>
          </svg>
        ))}

        {showCloseButton && (
          <button type="button" className="modal-close-btn" onClick={handleClose} aria-label={closeLabel}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        {showLogo && (
          <div className="modal-header">
            <div className="logo-container">
              <img src={logo} alt="Construct Logo" className="modal-logo" />
            </div>
          </div>
        )}

        <div className="modal-content">
          {size === 'wide' && (
            <div className="announcement-roofline" aria-hidden="true">
              <svg className="announcement-roofs" viewBox="0 0 240 56" fill="none" focusable="false">
                <path d="M2 54L27 25H58M2 54h33l35-42h44M27 25l16 16M70 12l26 25M80 54l47-50 45 50h66l-27-35-14-3M127 4l54 10m0 14V1h16v27" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </div>
          )}
          {imageUrl && (
            <div className="announcement-image-container">
              <img
                src={imageUrl}
                alt={imageAlt}
                className="announcement-image"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          {title && <h2 className="announcement-title">{title}</h2>}
          {message && <p className="announcement-message">{message}</p>}
          {children && <div className="announcement-actions">{children}</div>}
        </div>

        {autoClose && (
          <div className="auto-close-progress">
            <div className="progress-bar" style={{ animationDuration: `${autoCloseTime}ms` }} />
          </div>
        )}
      </div>
    </dialog>
  );
};

export default AnnouncementModal;
