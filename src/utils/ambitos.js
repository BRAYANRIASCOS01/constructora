import colombia from '../assets/portafolio/colombia.jpg';
import estadosUnidos from '../assets/portafolio/estados-unidos.jpg';
import inmuebles from '../assets/Casas_de_Lujo/IMG_20200130_115403.webp';

const ambitos = [
  {
    key: 'colombia',
    image: colombia,
    route: '/proyectos-colombia',
    openCrop: '50% 58%',
    closedCrop: '40% 50%',
  },
  {
    key: 'estadosUnidos',
    image: estadosUnidos,
    route: '/proyectos-usa',
    openCrop: '50% 60%',
    closedCrop: '12% 50%',
  },
  {
    key: 'inmobiliarios',
    image: inmuebles,
    route: '/todos-los-proyectos',
    openCrop: '50% 68%',
    closedCrop: '58% 50%',
  },
];

export default ambitos;
