import logo from '../../assets/logo-navegacion.webp';
import pdfCasaSegunda from '../../assets/pdfs/RESIDENCE_NEW_SINGLE_FAMILY.pdf';
import aerialCover from '../../assets/casaUsaSegunda/casa_usa_segunda_1.webp';
import facadeFront from '../../assets/casaUsaSegunda/casa_usa_segunda.webp';
import photo2 from '../../assets/casaUsaSegunda/casa_usa_segunda_2.webp';
import photo3 from '../../assets/casaUsaSegunda/casa_usa_segunda_3.webp';
import photo4 from '../../assets/casaUsaSegunda/casa_usa_segunda_4.webp';
import photo5 from '../../assets/casaUsaSegunda/casa_usa_segunda_5.webp';
import photo6 from '../../assets/casaUsaSegunda/casa_usa_segunda_6.webp';
import photo7 from '../../assets/casaUsaSegunda/casa_usa_segunda_7.webp';
import photo8 from '../../assets/casaUsaSegunda/casa_usa_segunda_8.webp';
import photo9 from '../../assets/casaUsaSegunda/casa_usa_segunda_9.webp';
import photo10 from '../../assets/casaUsaSegunda/casa_usa_segunda_10.webp';
import photo11 from '../../assets/casaUsaSegunda/casa_usa_segunda_11.webp';
import photo12 from '../../assets/casaUsaSegunda/casa_usa_segunda_12.webp';
import photo13 from '../../assets/casaUsaSegunda/casa_usa_segunda_13.webp';
import photo14 from '../../assets/casaUsaSegunda/casa_usa_segunda_14.webp';
import photo15 from '../../assets/casaUsaSegunda/casa_usa_segunda_15.webp';
import photo16 from '../../assets/casaUsaSegunda/casa_usa_segunda_16.webp';
import photo17 from '../../assets/casaUsaSegunda/casa_usa_segunda_17.webp';
import photo18 from '../../assets/casaUsaSegunda/casa_usa_segunda_18.webp';
import photo19 from '../../assets/casaUsaSegunda/casa_usa_segunda_19.webp';
import photo20 from '../../assets/casaUsaSegunda/casa_usa_segunda_20.webp';
import photo21 from '../../assets/casaUsaSegunda/casa_usa_segunda_21.webp';
import photo22 from '../../assets/casaUsaSegunda/casa_usa_segunda_22.webp';
import photo23 from '../../assets/casaUsaSegunda/casa_usa_segunda_23.webp';
import photo24 from '../../assets/casaUsaSegunda/casa_usa_segunda_24.webp';
import floorPlan from '../../assets/casaUsaSegunda/casa_usa_segunda_25.webp';
import expertos from '../expertos';
import { casaUsaSegundaEn, casaUsaSegundaEs } from './casaUsaSegundaCopy';

const thumbModules = import.meta.glob('../../assets/casaUsaSegunda/miniaturas/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const thumbnails = Object.keys(thumbModules)
  .sort()
  .map((path) => thumbModules[path]);

const gallerySources = [
  aerialCover,
  facadeFront,
  photo2,
  photo3,
  photo4,
  photo5,
  photo6,
  photo7,
  photo8,
  photo9,
  photo10,
  photo11,
  photo12,
  photo13,
  photo14,
  photo15,
  photo16,
  photo17,
  photo18,
  photo19,
  photo20,
  photo21,
  photo22,
  photo23,
  photo24,
];

const casaUsaSegunda = {
  name: 'Casa unifamiliar 2',
  logo,
  cover: { src: aerialCover, width: 1024, height: 576 },
  copy: { es: casaUsaSegundaEs, en: casaUsaSegundaEn },
  sections: [
    {
      id: 'descripcion',
      type: 'description',
      pdf: pdfCasaSegunda,
      pdfName: 'Planos-Casa-Cape-Coral-2027-NE-18th-St.pdf',
    },
    {
      id: 'plano',
      type: 'plan',
      image: { src: floorPlan, width: 1024, height: 768 },
    },
    {
      id: 'especificaciones',
      type: 'amenities',
      groups: [
        { id: 'interior', items: ['building', 'sparkles', 'lounge'] },
        { id: 'exterior', items: ['shield', 'sun', 'car'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: gallerySources.map((src, index) => ({
        src,
        thumbnail: thumbnails[index],
      })),
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3258.456228064646!2d-81.93233099999999!3d26.686657000000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88db43955d4d3f3b%3A0x4090b22e7e28a181!2s2027%20NE%2018th%20St%2C%20Cape%20Coral%2C%20FL%2033909%2C%20EE.%20UU.!5e1!3m2!1ses-419!2sco!4v1753743726002!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=2027+NE+18th+St%2C+Cape+Coral%2C+FL+33909%2C+USA',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'yulei'),
    },
  ],
};

export default casaUsaSegunda;
