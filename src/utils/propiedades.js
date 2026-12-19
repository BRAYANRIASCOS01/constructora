import luxuryPhoto from '../assets/Casas_de_Lujo/IMG_20200130_115403.webp';

// Fuente única para las categorías de la sección Propiedades.
// Cuando exista inventario real de Apartamentos o Lotes independientes,
// basta con agregar objetos { id, title, location, area, description, photo, whatsappText }
// al arreglo `items` correspondiente y la vista dejará de mostrar el estado Próximamente.
export const propertyCategories = [
  {
    id: 'casas-lujo',
    slug: 'casas-lujo',
    route: '/casas-lujo',
    status: 'available',
    photo: luxuryPhoto,
    items: null,
  },
  {
    id: 'apartamentos',
    slug: 'apartamentos',
    route: '/propiedades/apartamentos',
    status: 'comingSoon',
    photo: null,
    items: [],
  },
  {
    id: 'lotes',
    slug: 'lotes',
    route: '/propiedades/lotes',
    status: 'comingSoon',
    photo: null,
    items: [],
  },
];

export function getPropertyCategory(slug) {
  return propertyCategories.find((category) => category.slug === slug) || null;
}
