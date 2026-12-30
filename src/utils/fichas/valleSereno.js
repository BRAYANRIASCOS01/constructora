import coverPhoto from '../../assets/valle-sereno-aerea.webp';
import logo from '../../assets/proyectos-en-marcha/valle-sereno-logo.png';
import advisorPhoto from '../../assets/expertos/asesora-ficha.webp';
import aerialOne from '../../assets/valle-sereno/foto-aerea-01.webp';
import aerialTwo from '../../assets/valle-sereno/foto-aerea-02.webp';
import aerialThree from '../../assets/valle-sereno/foto-aerea-03.webp';
import stagePlan from '../../assets/valle-sereno/plano-etapa-1.webp';
import LotesValleSereno from '../../components/ficha/LotesValleSereno';
import expertos from '../expertos';
import { valleEn, valleEs } from './valleSerenoCopy';

const cover = { src: coverPhoto, width: 1920, height: 1080 };
const photoOne = { src: aerialOne, width: 1200, height: 1600 };
const photoTwo = { src: aerialTwo, width: 1200, height: 1600 };
const photoThree = { src: aerialThree, width: 1200, height: 1600 };
const plan = { src: stagePlan, width: 2200, height: 1238 };

const valleSereno = {
  name: 'Valle Sereno',
  logo,
  cover,
  copy: { es: valleEs, en: valleEn },
  primaryAction: '#lotes',
  sections: [
    { id: 'descripcion', type: 'description' },
    {
      id: 'lotes',
      type: 'plan',
      component: LotesValleSereno,
      image: plan,
      area: '60 m²',
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: [cover, photoOne, photoTwo, photoThree],
      videoId: 'dhqb2DeQVms',
      videoPoster: coverPhoto,
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7966.928037465635!2d-76.5476964!3d3.234094!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e309d003fcd92f7%3A0xce4aa6f07db22e85!2sValle%20Sereno!5e0!3m2!1ses-419!2sco!4v1796350669955!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=Valle+Sereno+urbanizaci%C3%B3n%2C+v%C3%ADa+Paso+de+la+Bolsa%2C+Jamund%C3%AD%2C+Valle+del+Cauca%2C+Colombia',
      travelTime: '5 min',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'sofia'),
      photo: advisorPhoto,
    },
  ],
  anchorAliases: { 'mapa-interactivo': 'lotes' },
};

export default valleSereno;
