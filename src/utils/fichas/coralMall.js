import logo from '../../assets/proyectos-en-marcha/coral-mall-logo.png';
import planosCoralPdf from '../../assets/pdfs/planos_coral.pdf';
import localCoral1 from '../../assets/coral_mall/local_coral1.webp';
import localCoral2 from '../../assets/coral_mall/local_coral2.webp';
import localCoral3 from '../../assets/coral_mall/local_coral3.webp';
import localCoral4 from '../../assets/coral_mall/local_coral4.webp';
import localCoral5 from '../../assets/coral_mall/local_coral5.webp';
import copeCoral2 from '../../assets/coral_mall/cope_coral2.webp';
import copeCoral3 from '../../assets/coral_mall/cope_coral3.webp';
import thumb1 from '../../assets/coral_mall/miniaturas/miniatura-01.webp';
import thumb2 from '../../assets/coral_mall/miniaturas/miniatura-02.webp';
import thumb3 from '../../assets/coral_mall/miniaturas/miniatura-03.webp';
import thumb4 from '../../assets/coral_mall/miniaturas/miniatura-04.webp';
import thumb5 from '../../assets/coral_mall/miniaturas/miniatura-05.webp';
import thumb6 from '../../assets/coral_mall/miniaturas/miniatura-06.webp';
import thumb7 from '../../assets/coral_mall/miniaturas/miniatura-07.webp';
import expertos from '../expertos';
import { coralMallEn, coralMallEs } from './coralMallCopy';

const coralMall = {
  name: 'Coral Mall',
  logo,
  cover: { src: localCoral1, width: 1280, height: 720 },
  copy: { es: coralMallEs, en: coralMallEn },
  sections: [
    {
      id: 'descripcion',
      type: 'description',
      pdf: planosCoralPdf,
      pdfName: 'Planos-Coral-Mall.pdf',
    },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'units', image: { src: localCoral1, width: 1280, height: 720 } },
        { id: 'location', image: { src: copeCoral2, width: 940, height: 675 } },
        { id: 'investment', image: { src: localCoral2, width: 1280, height: 720 } },
        { id: 'design', image: { src: localCoral3, width: 1280, height: 720 } },
        { id: 'parking', image: { src: localCoral5, width: 1280, height: 720 } },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: [
        { src: localCoral1, thumbnail: thumb1 },
        { src: localCoral2, thumbnail: thumb2 },
        { src: localCoral3, thumbnail: thumb3 },
        { src: localCoral4, thumbnail: thumb4 },
        { src: localCoral5, thumbnail: thumb5 },
        { src: copeCoral2, thumbnail: thumb6 },
        { src: copeCoral3, thumbnail: thumb7 },
      ],
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3080.855319345066!2d-82.00755649185662!3d26.646388419501477!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88db46662259419b%3A0xca7775557e291078!2s300%20Chiquita%20Blvd%20S%2C%20Cape%20Coral%2C%20FL%2033991%2C%20EE.%20UU.!5e1!3m2!1ses-419!2sco!4v1753512612201!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=300+Chiquita+Blvd+S%2C+Cape+Coral%2C+FL+33991%2C+USA',
      travelTime: '19 km',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'yulei'),
    },
  ],
};

export default coralMall;
