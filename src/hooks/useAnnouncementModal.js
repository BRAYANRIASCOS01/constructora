import { useCallback, useEffect, useState } from 'react';

const useAnnouncementModal = (announcementId, options = {}) => {
  const {
    showOnFirstVisit = true,
    showOnReload = false,
    imageUrl,
    oncePerSession = false,
    localStorageKey = 'announcementModal'
  } = options;

  const [isOpen, setIsOpen] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const storageKey = `${localStorageKey}_${announcementId}`;
  const storageName = oncePerSession ? 'sessionStorage' : 'localStorage';

  useEffect(() => {
    const hasShownBefore = () => {
      try {
        return Boolean(window[storageName].getItem(storageKey));
      } catch {
        return false;
      }
    };
    const shouldShow = () => showOnReload || (showOnFirstVisit && !hasShownBefore());

    if (!shouldShow()) return;

    let cancelled = false;
    let timer;
    const scheduleOpen = () => {
      if (cancelled) return;
      timer = setTimeout(() => {
        if (!shouldShow()) return;
        if (showOnFirstVisit) {
          try {
            window[storageName].setItem(storageKey, 'true');
          } catch {
            // El anuncio sigue disponible si el navegador bloquea el almacenamiento.
          }
        }
        setIsOpen(true);
        setHasShown(true);
      }, 1000);
    };

    if (imageUrl) {
      const image = new Image();
      image.src = imageUrl;
      image.decode().then(scheduleOpen, () => {
        // La próxima visita puede volver a intentar cargar la imagen.
      });
    } else {
      scheduleOpen();
    }

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [storageName, storageKey, showOnFirstVisit, showOnReload, imageUrl]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const resetModal = () => {
    window[storageName].removeItem(storageKey);
    setHasShown(false);
    setIsOpen(false);
  };

  const forceShow = () => {
    setIsOpen(true);
  };

  return {
    isOpen,
    hasShown,
    closeModal,
    resetModal,
    forceShow
  };
};

export default useAnnouncementModal;
