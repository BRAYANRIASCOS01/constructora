import coverPhoto from '../../assets/proyectos-en-marcha/quintas-marbella-foto.webp';
import logo from '../../assets/proyectos-en-marcha/quintas-marbella-logo.png';
import planImage from '../../assets/quintas_marbella/plano-quintas-marbella.webp';
import freedomPhoto from '../../assets/quintas_marbella/galeria/foto-01.webp';
import mixedPhoto from '../../assets/quintas_marbella/galeria/foto-03.webp';
import videoPoster from '../../assets/quintas_marbella/galeria/foto-07.webp';
import locationPhoto from '../../assets/quintas_marbella/galeria/foto-08.webp';
import expertos from '../expertos';
import { quintasMarbellaEn, quintasMarbellaEs } from './quintasMarbellaCopy';

const galleryAssets = import.meta.glob('../../assets/quintas_marbella/galeria/*.webp', {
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

const quintasMarbella = {
  name: 'Quintas de Marbella',
  logo,
  cover: { src: coverPhoto, width: 1400, height: 788 },
  copy: { es: quintasMarbellaEs, en: quintasMarbellaEn },
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'lotes',
      type: 'plan',
      image: { src: planImage, width: 2200, height: 1555 },
      area: '90,3 m²',
    },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'freedom', image: { src: freedomPhoto, width: 1600, height: 900 } },
        { id: 'location', image: { src: locationPhoto, width: 1280, height: 720 } },
        { id: 'mixed', image: { src: mixedPhoto, width: 1600, height: 900 } },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'pNOQshnDNvQ',
      videoPoster,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3646.24297798336!2d-76.52254687589681!3d3.2354696279669084!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zM8KwMTQnMDguNiJOIDc2wrAzMScxNy43Ilc!5e1!3m2!1ses-419!2sco!4v1754083788503!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=3.235722,-76.521583',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'ludivia'),
    },
  ],
};

export default quintasMarbella;
