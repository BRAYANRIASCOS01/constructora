// Distribución y valores ficticios para probar la ficha, con los contornos de Dot como referencia.
export const lotesDeEjemplo = [
  {
    id: '01', zone: 'A', frontage: 14, depth: 28, status: 'available',
    points: '265,411 345.5,437 293.75,530 206,490.5', labelX: 277.6, labelY: 467.1,
  },
  {
    id: '02', zone: 'A', frontage: 16, depth: 30, status: 'reserved',
    points: '345.5,437 426,463 408,553 293.75,530', labelX: 368.3, labelY: 495.8,
  },
  {
    id: '03', zone: 'A', frontage: 15, depth: 31, status: 'available',
    points: '206,490.5 293.75,530 242,623 147,570', labelX: 222.2, labelY: 553.4,
  },
  {
    id: '04', zone: 'A', frontage: 18, depth: 32, status: 'sold',
    points: '293.75,530 408,553 390,643 337,676 242,623', labelX: 334.1, labelY: 605,
  },
  {
    id: '05', zone: 'B', frontage: 13, depth: 27, status: 'available',
    points: '340,310 394,326.5 369.75,381.75 302.5,360.5', labelX: 351.6, labelY: 344.7,
  },
  {
    id: '06', zone: 'B', frontage: 15, depth: 29, status: 'available',
    points: '394,326.5 448,343 437,403 369.75,381.75', labelX: 412.2, labelY: 363.6,
  },
  {
    id: '07', zone: 'B', frontage: 14, depth: 33, status: 'reserved',
    points: '302.5,360.5 369.75,381.75 345.5,437 265,411', labelX: 320.7, labelY: 397.6,
  },
  {
    id: '08', zone: 'B', frontage: 16, depth: 34, status: 'available',
    points: '369.75,381.75 437,403 426,463 345.5,437', labelX: 394.6, labelY: 421.2,
  },
  {
    id: '09', zone: 'C', frontage: 11, depth: 26, status: 'sold',
    points: '413,209 441,213 417.5,269.75 376.5,259.5', labelX: 412, labelY: 237.8,
    illustrativeDimensions: {
      frontEdge: [0, 3],
      rearEdge: [1, 2],
      frontLabel: [368, 224],
      depthLabel: [439, 254],
    },
  },
  {
    id: '10', zone: 'C', frontage: 12, depth: 28, status: 'available',
    points: '441,213 469,217 458.5,280 417.5,269.75', labelX: 446.5, labelY: 244.9,
  },
  {
    id: '11', zone: 'C', frontage: 13, depth: 29, status: 'reserved',
    points: '376.5,259.5 417.5,269.75 394,326.5 340,310', labelX: 382, labelY: 291.4,
  },
  {
    id: '12', zone: 'C', frontage: 14, depth: 30, status: 'available',
    points: '417.5,269.75 458.5,280 448,343 394,326.5', labelX: 429.5, labelY: 304.8,
  },
];
