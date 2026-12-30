import coverPhoto from '../../assets/proyectos-en-marcha/san-miguel-foto.webp';
import logo from '../../assets/proyectos-en-marcha/san-miguel-logo.png';
import planImage from '../../assets/san_miguel/plano-san-miguel.webp';
import locationPhoto from '../../assets/san_miguel/galeria/foto-07.webp';
import lotsPhoto from '../../assets/san_miguel/galeria/foto-04.webp';
import commercialPhoto from '../../assets/san_miguel/galeria/foto-03.webp';
import connectivityPhoto from '../../assets/san_miguel/galeria/foto-02.webp';
import expertos from '../expertos';
import { sanMiguelEn, sanMiguelEs } from './sanMiguelCopy';

const galleryAssets = import.meta.glob('../../assets/san_miguel/galeria/*.webp', {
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

const sanMiguel = {
  name: 'San Miguel',
  logo,
  cover: { src: coverPhoto, width: 1400, height: 788 },
  copy: { es: sanMiguelEs, en: sanMiguelEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'lotes',
      type: 'plan',
      image: { src: planImage, width: 2200, height: 1238 },
      area: '150 m²',
    },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'location', image: { src: locationPhoto, width: 1600, height: 904 } },
        { id: 'lots', image: { src: lotsPhoto, width: 1600, height: 900 } },
        { id: 'commercial', image: { src: commercialPhoto, width: 1600, height: 900 } },
        { id: 'connectivity', image: { src: connectivityPhoto, width: 1600, height: 779 } },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://maps.google.com/maps?q=3.633049,-76.387315&z=16&hl=es&output=embed',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=3.633049,-76.387315',
      travelTime: '5 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'lina'),
    },
  ],
};

export default sanMiguel;
