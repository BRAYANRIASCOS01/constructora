import logo from '../../assets/logo-navegacion.webp';
import coverPhoto from '../../assets/coral_mall/portada-terrenos-usa.webp';
import TerrenosMapaFicha from '../../components/ficha/TerrenosMapaFicha';
import expertos from '../expertos';
import { landCities, lands } from '../terrenos';
import { terrenosFuturosEn, terrenosFuturosEs } from './terrenosFuturosCopy';

const terrenosFuturos = {
  name: 'Terrenos para futuro desarrollo',
  logo,
  cover: { src: coverPhoto, width: 1024, height: 576 },
  copy: { es: terrenosFuturosEs, en: terrenosFuturosEn },
  sections: [
    {
      id: 'ubicacion',
      type: 'location',
      component: TerrenosMapaFicha,
      hideHeading: true,
      lands,
      cities: landCities,
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'yulei'),
    },
  ],
};

export default terrenosFuturos;
