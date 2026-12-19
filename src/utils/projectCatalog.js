import proyectos from './proyectos';
import brand from '../assets/logo-navegacion.webp';
import vallePhoto from '../assets/proyectos-en-marcha/valle-sereno-foto.webp';
import valleLogo from '../assets/proyectos-en-marcha/valle-sereno-logo.png';
import rinconPhoto from '../assets/proyectos-en-marcha/rincon-del-lago-foto.webp';
import rinconLogo from '../assets/proyectos-en-marcha/rincon-del-lago-logo.png';
import sanMiguelPhoto from '../assets/proyectos-en-marcha/san-miguel-foto.webp';
import sanMiguelLogo from '../assets/proyectos-en-marcha/san-miguel-logo.png';
import marbellaPhoto from '../assets/proyectos-en-marcha/quintas-marbella-foto.webp';
import marbellaLogo from '../assets/proyectos-en-marcha/quintas-marbella-logo.png';
import coralPhoto from '../assets/proyectos-en-marcha/coral-mall-foto.webp';
import coralLogo from '../assets/proyectos-en-marcha/coral-mall-logo.png';
import puertasPhoto from '../assets/slider-portada/puertas-del-sol-640.webp';
import canaDulcePhoto from '../assets/cana_dulce/cana_dulce_galeria1.webp';
import palmerasPhoto from '../assets/slider-portada/palmeras-640.webp';
import canaBravaPhoto from '../assets/slider-portada/cana-brava-640.webp';

const details = {
  valle_sereno_titulo: { name: 'Valle Sereno', status: 'ongoing', photo: vallePhoto, logo: valleLogo },
  rincon_titulo: { name: 'Rincón del Lago', to: '/rincon-del-lago', status: 'ongoing', photo: rinconPhoto, logo: rinconLogo },
  sanmiguel_titulo: { name: 'San Miguel', status: 'ongoing', photo: sanMiguelPhoto, logo: sanMiguelLogo },
  marbella_titulo: { name: 'Quintas de Marbella', to: '/quintas-marbella', status: 'ongoing', photo: marbellaPhoto, logo: marbellaLogo },
  coral_titulo: { name: 'Coral Mall', to: '/coral-mall', status: 'ongoing', photo: coralPhoto, logo: coralLogo },
  puertas_sol_title: { name: 'Puertas del Sol', to: '/puertas-sol', status: 'finished', photo: puertasPhoto },
  caña_dulce_title: { name: 'Caña Dulce', status: 'finished', photo: canaDulcePhoto },
  palmeras_title: { name: 'Palmeras de la Italia', status: 'finished', photo: palmerasPhoto },
  cana_title: { name: 'Caña Brava', status: 'finished', photo: canaBravaPhoto },
  casa_usa_1_title: { nameKey: 'house1', to: '/casa-usa-primera', status: 'forSale', logo: brand },
  casa_usa_2_title: { nameKey: 'house2', to: '/casa-usa-segunda', status: 'forSale', logo: brand },
  terrenos_titulo: { nameKey: 'land', to: '/terrenos-construccion', status: 'future', logo: brand },
};

// The source catalog supplies the existing descriptions, locations and types.
// Keep the recommended order of the nine developments, then the US properties.
export const catalogProjects = Object.entries(details).map(([id, detail]) => {
  const project = proyectos.find(item => item.titulo === id);
  return {
    ...detail,
    id,
    country: project.ubicacion === 'cope_coral' ? 'usa' : 'colombia',
    location: project.ubicacion,
    type: project.tipo || 'terrenos',
    descriptionKey: project.descripcion,
    to: detail.to || project.enlace,
    photo: detail.photo || project.imagen,
    logo: detail.logo || project.imagen,
  };
});

export const catalogLocations = {
  jamundi_colombia: 'colombia',
  rozo_palmira: 'colombia',
  san_pedro: 'colombia',
  cope_coral: 'usa',
};

const residentialTypes = ['urbanizacion', 'condominio', 'casas'];
const lotTypes = ['urbanizacion', 'condominio', 'terrenos'];

export function matchesCatalogType(project, type) {
  if (!type) return true;
  if (type === 'lotes') return lotTypes.includes(project.type);
  if (type === 'residencial') return residentialTypes.includes(project.type);
  if (type === 'comercial') return project.type === 'locales';
  return project.type === type;
}

export function catalogName(project, copy) {
  return project.name || copy.names[project.nameKey];
}

export function filterCatalog(query, copy, language) {
  const { country, type, location, status, order } = query;
  const result = catalogProjects.filter(project =>
    (!country || project.country === country) &&
    matchesCatalogType(project, type) &&
    (!location || project.location === location) &&
    (!status || project.status === status)
  );
  if (order === 'az') result.sort((a, b) => catalogName(a, copy).localeCompare(catalogName(b, copy), language));
  if (order === 'za') result.sort((a, b) => catalogName(b, copy).localeCompare(catalogName(a, copy), language));
  if (order === 'ongoing') result.sort((a, b) => Number(b.status === 'ongoing') - Number(a.status === 'ongoing'));
  return result;
}

export function initialCatalogQuery(navigationFilters, lockedCountry = '') {
  const location = navigationFilters?.ubicacion;
  const type = navigationFilters?.tipoProyecto;
  const types = ['urbanizacion', 'condominio', 'casas', 'locales', 'terrenos', 'lotes', 'residencial', 'comercial'];
  const validLocation = Object.hasOwn(catalogLocations, location) ? location : '';
  const locationMatchesCountry = !lockedCountry || !validLocation || catalogLocations[validLocation] === lockedCountry;
  return {
    country: lockedCountry || '',
    type: types.includes(type) ? (type === 'locales' ? 'comercial' : type) : '',
    location: locationMatchesCountry ? validLocation : '',
    status: '',
    order: 'recommended',
  };
}
