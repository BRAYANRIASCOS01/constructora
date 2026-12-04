import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import '../styles/Slider.css'; // Crea este archivo para tus estilos personalizados
import Button from './Button';
import SliderImage from './SliderImage';
import { useIdioma } from '../context/IdiomaContext';

export default function Slider({ contenido = [], namespace = 'home' }) {
  const { t } = useIdioma();
  const [firstReady, setFirstReady] = useState(false);
  const hayVariasDiapositivas = contenido.length > 1;
 
  return (
   <div className="slider-container-slider">
  <Swiper
    modules={[Pagination, Autoplay, EffectFade]}
    pagination={hayVariasDiapositivas ? { clickable: true } : false}
    effect="fade"
    speed={1200}
    
    loop={hayVariasDiapositivas}
    autoplay={hayVariasDiapositivas ? { delay: 5000, disableOnInteraction: false } : false}
    allowTouchMove={hayVariasDiapositivas}
   
    className="slider-swiper-slider"
  >
    {contenido.map((slide, idx) => (
      <SwiperSlide key={`${slide.id || idx}-${slide.title}`}>
        <div
          className="slider-bg-slider"
          style={slide.preview ? { backgroundImage: `url(${slide.preview})` } : undefined}
        >
          <SliderImage
            src={slide.image}
            srcSet={slide.srcSet}
            first={idx === 0}
            firstReady={firstReady}
            onFirstReady={() => setFirstReady(true)}
          />
          <div className="slider-content-slider animate-fadeInUp">
            <h1 className="slider-title-slider animate-fadeIn">
              {namespace === 'casas_lujo' ? 'Casas de Lujo' : (t.slider?.[namespace]?.[slide.title] || slide.title)}
            </h1>
            <p className="slider-subtitle-slider animate-fadeIn" style={{ animationDelay: '0.3s' }}>
              {namespace === 'casas_lujo' ? 'Ambientes únicos en exclusivos sectores del Valle del Cauca' : (t.slider?.[namespace]?.[slide.subtitle] || slide.subtitle)}
            </p>
            <Button 
              whatsapp={true}
              style={{ animationDelay: '0.6s' }}
            >
              {namespace === 'casas_lujo' ? 'Contáctanos' : (t.slider?.[namespace]?.boton || "Contáctanos")}
            </Button>
          </div>
        </div>
      </SwiperSlide>
    ))}
  </Swiper>
</div>

  );
}
