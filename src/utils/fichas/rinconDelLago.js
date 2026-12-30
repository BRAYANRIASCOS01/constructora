import aerialPhoto from '../../assets/rincon_lago/slider/Slider_1_real.webp';
import advisorPhoto from '../../assets/rincon_lago/asesora-ficha.webp';
import progressPoster from '../../assets/rincon_lago/galeria-ga08/foto-09.webp';
import customHome from '../../assets/rincon_lago/render_1_rincon_resultado.webp';
import privacy from '../../assets/rincon_lago/render_2_rincon_resultado.webp';
import greenery from '../../assets/rincon_lago/render_3_rincon_resultado.webp';
import architecture from '../../assets/rincon_lago/render_4_rincon_resultado.webp';
import expertos from '../expertos';
import { mapaRinconLago } from '../imgadicional';
import { infoProyectos } from '../infoProyectos';
import { rinconEn, rinconEs } from './rinconDelLagoCopy';

const { logo } = infoProyectos.rincon;
const galleryAssets = import.meta.glob('../../assets/rincon_lago/galeria-ga08/*.webp', {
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

const rinconDelLago = {
  name: 'Rincón del Lago',
  copy: { es: rinconEs, en: rinconEn },
  cover: { src: aerialPhoto, width: 1920, height: 1080 },
  logo,
  sections: [
    {
      id: 'lotes',
      type: 'plan',
      image: { src: mapaRinconLago, width: 1043, height: 901 },
      area: '150 – 346 m²',
    },
    {
      id: 'caracteristicas',
      type: 'features',
      items: [
        { id: 'custom', image: { src: customHome, width: 838, height: 471 } },
        { id: 'privacy', image: { src: privacy, width: 972, height: 547 } },
        { id: 'greenery', image: { src: greenery, width: 1678, height: 1118 } },
        { id: 'architecture', image: { src: architecture, width: 1747, height: 982 } },
      ],
    },
    {
      id: 'amenidades',
      type: 'amenities',
      groups: [
        { id: 'relaxation', items: ['pool', 'sun'] },
        { id: 'sports', items: ['gym', 'volleyball', 'court'] },
        { id: 'social', items: ['lounge', 'playground', 'grill'] },
        { id: 'nature', items: ['green', 'trails', 'pets'] },
        { id: 'services', items: ['shops'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: galleryImages,
      videoId: 'RUWM2PWuJ2s',
      videoPoster: progressPoster,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3812.240232958078!2d-76.56931072524975!3d3.2498028525261127!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e3099e34939565f%3A0x7c4a30a48d886678!2sRinc%C3%B3n%20del%20LAGO!5e1!3m2!1ses-419!2sco!4v1753214846388!5m2!1ses-419!2sco',
      externalMap: 'https://maps.google.com/?cid=8956024292286948984',
      travelTime: '20 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
  anchorAliases: { inicio: 'resumen', expertos: 'asesoria', contactanos: 'asesoria' },
};

export default rinconDelLago;
