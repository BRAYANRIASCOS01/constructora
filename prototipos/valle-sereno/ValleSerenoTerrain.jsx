import { useId } from 'react';
import { stage1Catalogue } from '../../src/features/valle-sereno/catalogoEtapa1';

const sitePlan = stage1Catalogue.plan;

const fields = [
  { d: 'M-45 -1510 H1220 L1050 -820 310 -790 -45 -945Z', fill: '#b2aa79', rows: true },
  { d: 'M1250 -1510 H2550 L2400 -846 1655 -928 1095 -818Z', fill: '#a1ad7c' },
  { d: 'M30 -900 310 -760 1050 -784 918 -297 160 -150 -42 -281Z', fill: '#b9b087', rows: true },
  { d: 'M1092 -780 1640 -894 2557 -770 2418 -328 1825 -289 932 -139Z', fill: '#afbc88' },
  { d: 'M2590 -1450 H4050 L3970 -1056 3530 -742 2603 -795 2440 -859Z', fill: '#a9b47e', rows: true },
  { d: 'M4160 -1500 H5600 V-818 L5010 -813 4595 -1050 4010 -1050Z', fill: '#b4bc87' },
  { d: 'M2632 -734 3580 -714 3978 -1020 4593 -1015 4824 -484 3525 -225 2472 -369Z', fill: '#a1b17b', rows: true },
  { d: 'M4940 -694 5614 -790 5650 390 5300 428Z', fill: '#b2b47b', rows: true },
  { d: 'M5306 489 5615 454 5650 1530 5283 1530Z', fill: '#b4b983', rows: true },
  { d: 'M-30 1372 2560 1375 2900 1514H-30Z', fill: '#a0aa79' },
  { d: 'M2642 1383 5110 1397 5190 1520H2934Z', fill: '#adb486', rows: true },
];

const groves = [
  [528, -321, 548, 158, 24], [1085, -986, 400, 235, 26], [2405, -1066, 345, 206, 20],
  [4016, -1164, 460, 246, 34], [4713, -765, 273, 350, 21], [2987, -397, 400, 153, 23],
  [35, 574, 150, 390, 17], [1005, 1407, 472, 116, 23], [2200, 1320, 285, 132, 14],
  [3025, 1391, 469, 137, 23], [4635, 1383, 393, 127, 24], [5552, 783, 99, 362, 16],
  [1121, 210, 279, 50, 12], [490, 326, 95, 33, 7],
];

const trees = groves.flatMap(([x, y, spanX, spanY, count], grove) => Array.from({ length: count }, (_, index) => {
  const angle = index * 2.4 + grove;
  const radius = Math.sqrt((index + 1) / count);
  return {
    id: `${grove}-${index}`,
    x: Math.round(x + Math.cos(angle) * radius * spanX),
    y: Math.round(y + Math.sin(angle) * radius * spanY),
    size: 0.55 + ((index * 23 + grove * 7) % 15) / 25,
  };
}));

const roofs = [153, 476, 781, 1062, 1376, 1750, 1980, 2308, 2660, 3020, 3320, 3606, 4040, 4386, 4680];

export default function ValleSerenoTerrain({ copy }) {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;

  return (
    <g pointerEvents="none" aria-hidden="true" transform="rotate(90)">
      <defs>
        <linearGradient id={`${id}-terrain`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#d8d4a9" />
          <stop offset="1" stopColor="#b2bb88" />
        </linearGradient>
        <linearGradient id={`${id}-pasture`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#9baa72" />
          <stop offset=".58" stopColor="#b5bd84" />
          <stop offset="1" stopColor="#a0ad76" />
        </linearGradient>
        <pattern id={`${id}-furrows`} width="61" height="61" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
          <path d="M0 7H61 M0 24H61 M0 43H61" stroke="#586d42" strokeWidth="2.5" opacity=".16" />
          <path d="M0 10H61 M0 28H61 M0 48H61" stroke="#e8e0aa" strokeWidth="2" opacity=".28" />
        </pattern>
        <g id={`${id}-tree`}>
          <path d="M-18-20C0-31 24-23 30-4 39 18 18 36-2 35-22 37-38 22-35 3-34-9-26-16-18-20Z" fill="#354936" opacity=".21" transform="translate(11 12)" />
          <path d="M-17-25C-7-32 6-28 12-22 27-25 37-9 29 4 38 16 23 34 10 30-1 39-17 30-21 23-37 22-44 8-35-3-40-15-29-26-17-25Z" fill="#597747" />
          <path d="M-17-22C-5-28 7-24 10-16 24-18 31-8 23 0 28 12 15 21 5 16-5 24-23 16-22 7-34 6-36-5-28-11-28-17-24-22-17-22Z" fill="#7e985b" />
          <path d="M-25-11Q-22-23-10-20M-12-3Q-1-12 7-8M-8 10Q-1 8 2 12" fill="none" stroke="#a0ae67" strokeWidth="2.5" strokeLinecap="round" opacity=".85" />
        </g>
      </defs>

      <rect x="0" y="-1450" width="5580" height="2960" fill={paint('terrain')} />
      {fields.map(({ d, fill, rows }) => (
        <g key={d}>
          <path d={d} fill={fill} stroke="#83936a" strokeWidth="7" strokeOpacity=".45" />
          {rows && <path d={d} fill={paint('furrows')} />}
        </g>
      ))}

      <path d="M273.78 283.46 1695.77 66.73 4845-445 5109 977 1695.77 910.98 284.94 913.22Z" fill={paint('pasture')} stroke="#7e9462" strokeWidth="9" />
      <g fill="#899b64" opacity=".36">
        <path d="M1840 286Q2300 312 2865 25T4550-255L4700-242Q4150 2 3630 45T2690 473Q2107 481 1840 286Z" />
        <path d="M1940 762Q2450 538 2930 660T4000 725Q4390 665 4830 824L5030 910Q4250 838 3812 887T2660 814Q2320 741 1940 833Z" />
      </g>
      <path d="M1800 748Q2133 742 2730 479T3900 231Q4520 187 4880 490" fill="none" stroke="#d1c29b" strokeWidth="12" strokeOpacity=".48" strokeLinecap="round" />

      <path d="M-15 325 273.78 283.46 1695.77 66.73 4845-445 4910-459" fill="none" stroke="#758b67" strokeWidth="42" />
      <path d="M-15 325 273.78 283.46 1695.77 66.73 4845-445 4910-459" fill="none" stroke="#496d66" strokeWidth="21" />
      <path d="M-15 320 273.78 278.46 1695.77 61.73 4845-450 4910-464" fill="none" stroke="#91a68b" strokeWidth="4" />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-36 1022 1645 1015 3495 1041 5104 1091 M4800-1500 4845-445 5109 977 5215 1530" stroke="#9c8e71" strokeWidth="42" />
        <path d="M-36 1022 1645 1015 3495 1041 5104 1091 M4800-1500 4845-445 5109 977 5215 1530" stroke="#dfccaa" strokeWidth="26" />
        <path d="M-36 1286 1700 1272 5110 1322" stroke="#cfbc97" strokeWidth="19" />
        {roofs.map((x, index) => (
          <path key={x} d={`M${x - 37} ${1016 + index * 5} l-10 254`} stroke="#d0be99" strokeWidth="11" />
        ))}
      </g>
      {roofs.map((x, index) => (
        <g key={x} transform={`translate(${x} ${1108 + (index % 3) * 37 + index * 3})`}>
          <path d="M7 8H62V49H7Z" fill="#556345" opacity=".25" />
          <path d="M0 0H56V41H0Z" fill={index % 3 === 0 ? '#a9aa99' : '#b6896e'} />
          <path d="M0 0H56L47 20H9Z" fill={index % 3 === 0 ? '#c6c6b4' : '#cf9a7b'} />
          <path d="M9 20H47L56 41H0Z" fill={index % 3 === 0 ? '#949786' : '#a1725e'} />
        </g>
      ))}

      <path d="M273.78 297.9 1695.77 82 1695.77 910.98 284.94 913.22Z" fill="#e9dbbc" stroke="#a99f79" strokeWidth="5" />
      {Object.values(sitePlan.greenAreas).map((d) => <path key={d} d={d} fill="#93ab74" stroke="#7f985f" strokeWidth="3" />)}
      {Object.values(sitePlan.blocks).map((d) => <path key={d} d={d} fill="#bacb92" stroke="#819565" strokeWidth="4" />)}
      <path d={sitePlan.roadEdges.join(' ')} fill="none" stroke="#c3b58e" strokeWidth="2" strokeLinejoin="round" />
      {trees.map(({ id: treeId, x, y, size }) => (
        <use key={treeId} href={`#${id}-tree`} transform={`translate(${x} ${y}) scale(${size})`} />
      ))}

      <g fill="#3e563b" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="650">
        <text x="152" y="593" transform="rotate(-90 152 593)" fontSize="75">{copy.stage}</text>
        <text x="3250" y="450" transform="rotate(-90 3250 450)" fontSize="88" opacity=".72">{copy.property}</text>
      </g>
    </g>
  );
}
