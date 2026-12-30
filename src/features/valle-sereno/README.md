# Valle Sereno, Etapa 1

`MapaValleSereno.jsx` reúne el mapa, el terreno ilustrado y las vistas de lotes. La ficha lo carga desde `LotesValleSereno` y le pasa la ruta de la calculadora. El prototipo en `prototipos/valle-sereno/` abre el mismo mapa como página independiente.

`valle-sereno-etapa-1.json` es el catálogo compartido. Contiene los 301 lotes, los trazos de manzanas, bordes de vía y zonas verdes, la moneda, la versión del catálogo y las fuentes. Las vistas interactivas usan las coordenadas originales en puntos del PDF y el SVG exportado gira el plano 90°.

## Uso en el mapa y la calculadora

```js
import { getStage1ListPrice, getStage1Lot, stage1Catalogue } from './catalogoEtapa1.js';

const lot = getStage1Lot('244');
const price = getStage1ListPrice('244'); // 70200000 en stage1Catalogue.currency (COP)
```

- El identificador común es `lot.id`, con tres dígitos. La búsqueda también admite el número sin ceros iniciales y devuelve `null` si el lote no existe.
- `getStage1ListPrice` devuelve el importe de lista en COP o `null` si el precio está **Por confirmar**. El importe de lista es la base para calcular cuotas.
- El área, frente y fondo provienen de `ETAPA 1` del Excel recibido. Las áreas del Excel se confirmaron para las fichas, incluidas las de `001`, `017`, `120`, `136`, `235` y `245`.
- La disponibilidad confirmada para esta versión es de 301 lotes disponibles. `085` y `086` tienen precio pendiente. El precio de lista confirmado del `244` es de $70.200.000 COP.

## Exportación del plano

Ejecuta el comando desde la raíz del repositorio con la versión de Node.js del proyecto.

```sh
node scripts/export-valle-sereno-etapa-1.js valle-sereno-etapa-1.svg
```

El SVG se genera a partir de los mismos polígonos y conserva la versión del catálogo. Cada lote incluye su identificador, sector y manzana. Cuando cambien los datos de origen, actualiza el JSON y su `dataVersion` y vuelve a generar el SVG.
