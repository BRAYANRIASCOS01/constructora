export function rotateViewBoxClockwise(viewBox) {
  const [x, y, width, height] = viewBox.trim().split(/\s+/).map(Number);
  return [-y - height, x, height, width].join(' ');
}

export const terrainViewBox = rotateViewBoxClockwise('0 -810 5580 2320');

export function rotateLotClockwise(lot) {
  const points = lot.points.trim().split(/\s+/).map((point) => {
    const [x, y] = point.split(',').map(Number);
    return `${-y},${x}`;
  }).join(' ');

  return { ...lot, points, labelX: -lot.labelY, labelY: lot.labelX };
}
