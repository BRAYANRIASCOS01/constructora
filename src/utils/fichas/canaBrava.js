import logo from '../../assets/cana_brava/cana_brava_logo.webp';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import foto01 from '../../assets/cana_brava/galeria/foto-01.webp';
import foto02 from '../../assets/cana_brava/galeria/foto-02.webp';
import foto03 from '../../assets/cana_brava/galeria/foto-03.webp';
import foto04 from '../../assets/cana_brava/galeria/foto-04.webp';
import expertos from '../expertos';
import { canaBravaEn, canaBravaEs } from './canaBravaCopy';

const galleryAssets = import.meta.glob('../../assets/cana_brava/galeria/*.webp', {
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

const canaBrava = {
  name: 'Caña Brava',
  logo,
  cover: { src: foto01, width: 1600, height: 900 },
  copy: { es: canaBravaEs, en: canaBravaEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'countryside', image: { src: foto01, width: 1600, height: 900 } },
        { id: 'lots', image: { src: foto02, width: 1600, height: 900 } },
        { id: 'social', image: { src: foto03, width: 1600, height: 900 } },
        { id: 'sold', image: { src: foto04, width: 1600, height: 900 } },
      ],
    },
    {
      id: 'amenidades',
      type: 'amenities',
      groups: [
        { id: 'social', items: ['pool', 'lounge'] },
        { id: 'security', items: ['shield'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'hbDuQFcnO6c',
      videoPoster: foto03,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3600!2d-76.2741326!3d4.03699!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNMKwMDInMTMuMiJOIDc2wrAxNicyNi45Ilc!5e1!3m2!1ses-419!2sco!4v1754083788503!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=4.03699,-76.2741326',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
};

export default canaBrava;
