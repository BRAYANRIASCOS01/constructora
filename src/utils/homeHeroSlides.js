const images = import.meta.glob('../assets/slider-portada/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

const projects = [
  ['valle-sereno', 'Valle Sereno', 'jamundi_colombia', '/valle-sereno'],
  ['rincon-del-lago', 'Rincón del Lago', 'jamundi_colombia', '/rincon-del-lago'],
  ['puertas-del-sol', 'Puertas del Sol', 'jamundi_colombia', '/puertas-sol'],
  ['cana-brava', 'Caña Brava', 'san_pedro', '/cana-brava'],
  ['palmeras', 'Palmeras de la Italia', 'jamundi_colombia', '/palmeras-italia'],
];

export const featuredProjects = projects.map(([file, name, locationKey, to]) => {
  const widths = [640, 1120, 1600];
  const variants = widths.map(width => images['../assets/slider-portada/' + file + '-' + width + '.webp']);
  return {
    name,
    to,
    locationKey,
    photo: {
      src: variants[0],
      srcSet: variants.map((url, index) => url + ' ' + widths[index] + 'w').join(', '),
    },
  };
});
