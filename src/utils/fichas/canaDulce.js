import logo from '../../assets/cana_dulce/cana_dulce_logo.webp';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import foto01 from '../../assets/cana_dulce/galeria/foto-01.webp';
import foto02 from '../../assets/cana_dulce/galeria/foto-02.webp';
import foto03 from '../../assets/cana_dulce/galeria/foto-03.webp';
import foto04 from '../../assets/cana_dulce/galeria/foto-04.webp';
import expertos from '../expertos';
import { canaDulceEn, canaDulceEs } from './canaDulceCopy';

const galleryAssets = import.meta.glob('../../assets/cana_dulce/galeria/*.webp', {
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

const canaDulce = {
  name: 'Caña Dulce',
  logo,
  cover: { src: foto01, width: 1600, height: 900 },
  copy: { es: canaDulceEs, en: canaDulceEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'community', image: { src: foto01, width: 1600, height: 900 } },
        { id: 'lots', image: { src: foto02, width: 1600, height: 900 } },
        { id: 'social', image: { src: foto03, width: 1600, height: 900 } },
        { id: 'security', image: { src: foto04, width: 1600, height: 900 } },
      ],
    },
    {
      id: 'amenidades',
      type: 'amenities',
      groups: [
        { id: 'wellness', items: ['pool', 'sparkles'] },
        { id: 'social', items: ['lounge', 'playground', 'green'] },
        { id: 'security', items: ['shield', 'car', 'building'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'A7EXkNPyiF8',
      videoPoster: foto02,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3762.4209077290598!2d-76.2761726!3d4.032145!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e39dde3400ee8f7%3A0xaafd9c9c0f404f93!2sCa%C3%B1a%20Dulce!5e1!3m2!1ses-419!2sco!4v1754075037763!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=4.032145,-76.2761726',
      travelTime: '20 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
};

export default canaDulce;
