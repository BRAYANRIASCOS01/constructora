import logo from '../../assets/logo-navegacion.webp';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import foto01 from '../../assets/Casas_de_Lujo/galeria/foto-01.webp';
import foto04 from '../../assets/Casas_de_Lujo/galeria/foto-04.webp';
import foto08 from '../../assets/Casas_de_Lujo/galeria/foto-08.webp';
import expertos from '../expertos';
import { casasLujoEn, casasLujoEs } from './casasLujoCopy';

const galleryAssets = import.meta.glob('../../assets/Casas_de_Lujo/galeria/*.webp', {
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

const casasLujo = {
  name: 'Casas de lujo',
  logo,
  cover: { src: foto01, width: 1600, height: 900 },
  copy: { es: casasLujoEs, en: casasLujoEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'proceso',
      type: 'features',
      items: [
        { id: 'design', image: { src: foto01, width: 1600, height: 900 } },
        { id: 'build', image: { src: foto04, width: 800, height: 600 } },
        { id: 'finishes', image: { src: foto08, width: 800, height: 600 } },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
};

export default casasLujo;
