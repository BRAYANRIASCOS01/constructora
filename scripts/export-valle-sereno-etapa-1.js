import { writeFileSync } from 'node:fs';
import { argv } from 'node:process';
import { stage1Catalogue } from '../src/features/valle-sereno/catalogoEtapa1.js';
import { rotateLotClockwise, rotateViewBoxClockwise } from '../src/features/valle-sereno/orientacion.js';

const output = argv[2] ?? 'valle-sereno-etapa-1.svg';
const { project, stage, dataVersion, schemaVersion, sources, plan, lots } = stage1Catalogue;
const viewBox = rotateViewBoxClockwise(plan.viewBox);
const [x, y, width, height] = viewBox.split(' ').map(Number);
const metadata = JSON.stringify({ project, stage, dataVersion, schemaVersion, sources })
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const paths = (drawings) => Object.values(drawings).map((d) => `      <path d="${d}"/>`).join('\n');
const lotShapes = lots.map(rotateLotClockwise).map((lot) => `    <g id="lote-${lot.id}" data-lot-id="${lot.id}" data-polygon-id="${lot.polygonId}" data-sector="${lot.sector}" data-manzana="${lot.manzana}">
      <title>Lote ${lot.id}</title>
      <polygon points="${lot.points}"/>
      <text x="${lot.labelX}" y="${lot.labelY}">${lot.id}</text>
    </g>`).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-labelledby="title description" data-version="${dataVersion}">
  <title id="title">Valle Sereno · Plano de lotes de la Etapa 1</title>
  <desc id="description">Plano vectorial de 301 lotes, 13 manzanas, vías y 2 zonas verdes de la Etapa 1 de Valle Sereno.</desc>
  <metadata>${metadata}</metadata>
  <style>
    #lotes polygon { fill: #e8eddf; stroke: #587065; stroke-width: 1; }
    #lotes text { fill: #192f29; font: 700 12px system-ui, sans-serif; text-anchor: middle; dominant-baseline: middle; }
  </style>
  <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#f7f5ee"/>
  <g transform="rotate(90)">
    <g id="vias" fill="none" stroke="#969187" stroke-width="1.5">
${paths(plan.roadEdges)}
    </g>
    <g id="zonas-verdes" fill="#c3d6af" stroke="#738a62" stroke-width="1.2">
${paths(plan.greenAreas)}
    </g>
    <g id="manzanas" fill="none" stroke="#52685d" stroke-width="2.4">
${paths(plan.blocks)}
    </g>
  </g>
  <g id="lotes">
${lotShapes}
  </g>
</svg>
`;

writeFileSync(output, svg, 'utf8');
