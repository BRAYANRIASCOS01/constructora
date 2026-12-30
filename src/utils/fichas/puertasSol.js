import logo from '../../assets/puertas_sol/puertas_sol.webp';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import foto01 from '../../assets/puertas_sol/galeria/foto-01.webp';
import foto02 from '../../assets/puertas_sol/galeria/foto-02.webp';
import foto03 from '../../assets/puertas_sol/galeria/foto-03.webp';
import foto04 from '../../assets/puertas_sol/galeria/foto-04.webp';
import expertos from '../expertos';
import { puertasSolEn, puertasSolEs } from './puertasSolCopy';

const galleryAssets = import.meta.glob('../../assets/puertas_sol/galeria/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const galleryImages = Object.keys(galleryAssets)
  .filter((path) => path.includes('/foto-'))
  .sort()
  .map((path) => ({
    src: galleryAssets[path],
    thumbnail: galleryAssets[path.replace('/foto-', '/miniatura-')],
  }));

const puertasSol = {
  name: 'Puertas del Sol',
  logo,
  cover: { src: foto01, width: 1600, height: 904 },
  copy: { es: puertasSolEs, en: puertasSolEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'finished', image: { src: foto01, width: 1600, height: 904 } },
        { id: 'lots', image: { src: foto02, width: 1600, height: 902 } },
        { id: 'commercial', image: { src: foto03, width: 1600, height: 901 } },
        { id: 'green', image: { src: foto04, width: 1600, height: 900 } },
      ],
    },
    {
      id: 'amenidades',
      type: 'amenities',
      groups: [
        { id: 'commerce', items: ['fuel', 'building', 'shops', 'utensils'] },
        { id: 'environment', items: ['green', 'car'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'dWO2LGUfFdY',
      videoPoster: foto04,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d4756.276195077414!2d-76.558599!3d3.23861!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zM8KwMTQnMTkuMCJOIDc2wrAzMyczMS4wIlc!5e1!3m2!1ses-419!2sco!4v1754073391725!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=3.23861,-76.558599',
      travelTime: '8 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
};

export default puertasSol;
