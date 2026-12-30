import logo from '../../assets/palmeras_italia/palmeras_italia_logo.webp';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import coverPhoto from '../../assets/palmeras_italia/portada-palmeras-italia.webp';
import foto02 from '../../assets/palmeras_italia/galeria/foto-02.webp';
import expertos from '../expertos';
import { palmerasItaliaEn, palmerasItaliaEs } from './palmerasItaliaCopy';

const galleryAssets = import.meta.glob('../../assets/palmeras_italia/galeria/*.webp', {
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

const palmerasItalia = {
  name: 'Palmeras de la Italia',
  logo,
  cover: { src: coverPhoto, width: 1600, height: 900 },
  copy: { es: palmerasItaliaEs, en: palmerasItaliaEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'amenidades',
      type: 'amenities',
      groups: [
        { id: 'recreation', items: ['pool', 'playground', 'court'] },
        { id: 'social', items: ['lounge', 'shield'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'PUBhzK41_3A',
      videoPoster: foto02,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3600!2d-76.542251!3d3.22506!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zM8KwMTMnMzAuMiJOIDc2wrAzMiczMi4xIlc!5e1!3m2!1ses-419!2sco!4v1754083788503!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=3.22506,-76.542251',
      travelTime: '10 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
};

export default palmerasItalia;
