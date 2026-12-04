import { useEffect, useRef } from 'react';
import { useSwiperSlide } from 'swiper/react';

export default function SliderImage({ src, srcSet, first, firstReady, onFirstReady }) {
  const { isActive } = useSwiperSlide();
  const imgRef = useRef(null);

  useEffect(() => {
    if (first && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      onFirstReady?.();
    }
  }, [first, onFirstReady]);

  if (!first && !firstReady && !isActive) return null;

  return (
    <img
      ref={imgRef}
      className="slider-photo"
      alt=""
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? '100vw' : undefined}
      loading="eager"
      decoding={first ? 'auto' : 'async'}
      fetchPriority={first || isActive ? 'high' : 'low'}
      onLoad={first ? onFirstReady : undefined}
      onError={first ? onFirstReady : undefined}
    />
  );
}
