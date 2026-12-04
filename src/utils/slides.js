import img1Small from '../assets/slider-inicio/Diapositiva01-960.webp';
import img1Medium from '../assets/slider-inicio/Diapositiva01-1920.webp';
import preview1 from '../assets/slider-inicio/vista-previa.webp?inline';
import img2 from '../assets/slider-inicio/Diapositiva02.webp';
import img2Small from '../assets/slider-inicio/Diapositiva02-960.webp';
import preview2 from '../assets/slider-inicio/vista-previa-02.webp?inline';
import img3Small from '../assets/slider-inicio/Diapositiva03-960.webp';
import img3Medium from '../assets/slider-inicio/Diapositiva03-1920.webp';
import preview3 from '../assets/slider-inicio/vista-previa-03.webp?inline';
import img4Small from '../assets/slider-inicio/Diapositiva04-960.webp';
import img4Medium from '../assets/slider-inicio/Diapositiva04-1920.webp';
import preview4 from '../assets/slider-inicio/vista-previa-04.webp?inline';

const slides = [
  {
    image: img1Medium,
    srcSet: `${img1Small} 960w, ${img1Medium} 1920w`,
    preview: preview1,
    title: 'slide1_title',
    subtitle: 'slide1_subtitle'
  },
  {
    image: img2,
    srcSet: `${img2Small} 960w, ${img2} 1280w`,
    preview: preview2,
    title: 'slide2_title',
    subtitle: 'slide2_subtitle'
  },
  {
    image: img3Medium,
    srcSet: `${img3Small} 960w, ${img3Medium} 1920w`,
    preview: preview3,
    title: 'slide3_title',
    subtitle: 'slide3_subtitle'
  },
  {
    image: img4Medium,
    srcSet: `${img4Small} 960w, ${img4Medium} 1920w`,
    preview: preview4,
    title: 'slide4_title',
    subtitle: 'slide4_subtitle'
  }
];

export default slides;
