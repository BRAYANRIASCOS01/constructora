import catalogue from './valle-sereno-etapa-1.json' with { type: 'json' };

export { catalogue as stage1Catalogue };

const lotsById = new Map(catalogue.lots.map((lot) => [lot.id, lot]));

export function getStage1Lot(id) {
  if (typeof id !== 'string' && typeof id !== 'number') return null;

  const number = String(id).trim();
  if (!/^\d{1,3}$/.test(number)) return null;

  return lotsById.get(number.padStart(3, '0')) ?? null;
}

export function getStage1ListPrice(id) {
  const price = getStage1Lot(id)?.price;
  return price?.status === 'listed' && Number.isFinite(price.amount) ? price.amount : null;
}
