import logo from '../../assets/logo-navegacion.webp';
import pdfCasaPrimera from '../../assets/pdfs/New_Residence_Sigle_Family_Architectural_Structural_Plan.pdf';
import fachadaImg from '../../assets/casaUsaPrimera/Fachada.webp';
import planImg from '../../assets/casaUsaPrimera/ArchitecturalStructuralPlanDistribucion.webp';
import thumb1 from '../../assets/casaUsaPrimera/miniaturas/miniatura-01.webp';
import thumb2 from '../../assets/casaUsaPrimera/miniaturas/miniatura-02.webp';
import expertos from '../expertos';
import { casaUsaPrimeraEn, casaUsaPrimeraEs } from './casaUsaPrimeraCopy';

const casaUsaPrimera = {
  name: 'Casa unifamiliar 1',
  logo,
  cover: { src: fachadaImg, width: 2200, height: 1700 },
  copy: { es: casaUsaPrimeraEs, en: casaUsaPrimeraEn },
  sections: [
    {
      id: 'descripcion',
      type: 'description',
      pdf: pdfCasaPrimera,
      pdfName: 'Planos-Casa-Cape-Coral-2032-NE-18th-St.pdf',
    },
    {
      id: 'plano',
      type: 'plan',
      image: { src: planImg, width: 1650, height: 1275 },
      area: '2.585 sq ft',
    },
    {
      id: 'especificaciones',
      type: 'amenities',
      groups: [
        { id: 'interior', items: ['building', 'sparkles', 'lounge'] },
        { id: 'structure', items: ['shield', 'sun', 'car'] },
      ],
    },
    {
      id: 'galeria',
      type: 'gallery',
      images: [
        { src: fachadaImg, thumbnail: thumb1 },
        { src: planImg, thumbnail: thumb2 },
      ],
    },
    {
      id: 'ubicacion',
      type: 'location',
      mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3258.466718696111!2d-81.93471705813184!3d26.685602048661842!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88db43955bc9064b%3A0x6c57e1bb2a7a070f!2s2032%20NE%2018th%20St%2C%20Cape%20Coral%2C%20FL%2033909%2C%20EE.%20UU.!5e1!3m2!1ses-419!2sco!4v1753734547793!5m2!1ses-419!2sco',
      externalMap: 'https://www.google.com/maps/search/?api=1&query=2032+NE+18th+St%2C+Cape+Coral%2C+FL+33909%2C+USA',
    },
    {
      id: 'asesoria',
      type: 'advisory',
      advisor: expertos.find(({ clave }) => clave === 'yulei'),
    },
  ],
};

export default casaUsaPrimera;
