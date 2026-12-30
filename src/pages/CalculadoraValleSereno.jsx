import { useEffect, useRef, useState } from 'react';
import { FiArrowDown, FiArrowLeft, FiArrowUpRight, FiHome, FiList, FiSearch, FiSliders } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useIdioma } from '../context/IdiomaContext';
import { getStage1ListPrice, getStage1Lot, stage1Catalogue } from '../features/valle-sereno/catalogoEtapa1';
import {
  STAGE1_FINANCING_RULES,
  calculateStage1Financing,
  clampDownPaymentPercent,
  getMinDownPaymentPercent,
} from '../features/valle-sereno/financiacionEtapa1';
import { useWhatsApp } from '../hooks/useWhatsApp';
import '../styles/CalculadoraValleSereno.css';

const projectPath = '/valle-sereno';
const mapEnabled = import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT;
const emptyAmount = '—';

const texts = {
  es: {
    locale: 'es-CO',
    title: 'Calcula tu financiación',
    calculator: 'Calculadora',
    back: 'Volver a Valle Sereno',
    map: 'Volver al mapa',
    selectLot: 'Selecciona tu lote',
    inventory: 'Lote del inventario',
    lotLabel: ({ id, sector }) => `Lote ${id} · Sector ${sector}`,
    invalidLot: 'No encontramos el lote solicitado. Elige otro del catálogo.',
    search: 'Buscar por número o sector',
    example: 'Ej. 024 o sector 2',
    results: 'Lotes encontrados',
    count: (total) => (total === 1 ? '1 lote' : `${total} lotes`),
    noResults: 'No encontramos lotes que coincidan con la búsqueda.',
    area: 'Área del lote',
    availabilityLabel: 'Disponibilidad',
    availability: { available: 'Disponible', reserved: 'Reservado', sold: 'Vendido' },
    price: 'Precio de lista',
    pending: 'Por confirmar',
    pricePending: 'Precio por confirmar',
    configure: 'Configura el pago',
    payment: 'Modalidad de pago',
    cash: 'Contado',
    finance: 'Financiado',
    initial: 'Cuota inicial',
    initialInputLabel: 'Porcentaje de cuota inicial',
    initialHintLot: (min, max, sector) => `Mínimo ${min}% en Sector ${sector} · hasta ${max}%`,
    initialHintDefault: (max) => `Mínimo 15% en Sector 1 y 10% en Sectores 2 y 3 · hasta ${max}%`,
    term: 'Plazo',
    termYears: (years) => (years === 1 ? '1 año' : `${years} años`),
    termMonthsShort: (months) => `${months} m`,
    termSummary: (months) => {
      const years = months / 12;
      return `${months} meses (${years === 1 ? '1 año' : `${years} años`})`;
    },
    financeSelectPrompt: 'Selecciona un lote para calcular las cuotas. La inicial mínima es de 15% en Sector 1 y 10% en Sectores 2 y 3.',
    financePendingLot: 'El precio de lista de este lote está por confirmar. Puedes solicitar la cotización por WhatsApp.',
    financeNote: (rate) => `Valores estimados con tasa fija de ${rate} mensual. Sujetos a confirmación comercial.`,
    cashPrice: 'Precio de contado',
    cashSelectPrompt: 'Selecciona un lote para consultar su precio de contado.',
    cashPendingLot: 'El precio de contado de este lote está por confirmar. Puedes solicitar la cotización por WhatsApp.',
    cashNote: 'Pago único de contado sin intereses, equivalente al precio final de lista.',
    summary: 'Resumen de tu pago',
    monthly: 'Cuota mensual',
    total: 'Total a pagar',
    balance: 'Saldo financiado',
    rate: 'Tasa mensual',
    interest: 'Intereses',
    quote: 'Solicitar cotización por WhatsApp',
    quoteSelectNote: 'Selecciona un lote para solicitar tu cotización por WhatsApp.',
    quoteNote: 'WhatsApp abrirá un borrador con el resumen de tu simulación. Podrás revisarlo antes de enviarlo.',
    viewSummary: 'Ver resumen',
  },
  en: {
    locale: 'en-US',
    title: 'Calculate your financing',
    calculator: 'Calculator',
    back: 'Back to Valle Sereno',
    map: 'Back to the map',
    selectLot: 'Select your lot',
    inventory: 'Lot from inventory',
    lotLabel: ({ id, sector }) => `Lot ${id} · Sector ${sector}`,
    invalidLot: 'We couldn’t find the requested lot. Choose another from the catalogue.',
    search: 'Search by lot number or sector',
    example: 'E.g. 024 or sector 2',
    results: 'Matching lots',
    count: (total) => (total === 1 ? '1 lot' : `${total} lots`),
    noResults: 'No lots matched your search.',
    area: 'Lot area',
    availabilityLabel: 'Availability',
    availability: { available: 'Available', reserved: 'Reserved', sold: 'Sold' },
    price: 'List price',
    pending: 'To be confirmed',
    pricePending: 'Price to be confirmed',
    configure: 'Configure your payment',
    payment: 'Payment option',
    cash: 'Cash',
    finance: 'Financed',
    initial: 'Down payment',
    initialInputLabel: 'Down payment percentage',
    initialHintLot: (min, max, sector) => `Minimum ${min}% in Sector ${sector} · up to ${max}%`,
    initialHintDefault: (max) => `Minimum 15% in Sector 1 and 10% in Sectors 2 and 3 · up to ${max}%`,
    term: 'Term',
    termYears: (years) => (years === 1 ? '1 yr' : `${years} yrs`),
    termMonthsShort: (months) => `${months} mo`,
    termSummary: (months) => {
      const years = months / 12;
      return `${months} months (${years === 1 ? '1 year' : `${years} years`})`;
    },
    financeSelectPrompt: 'Select a lot to calculate installments. Minimum down payment is 15% in Sector 1 and 10% in Sectors 2 and 3.',
    financePendingLot: 'The list price for this lot is pending confirmation. You can request a quote on WhatsApp.',
    financeNote: (rate) => `Estimated values using a fixed ${rate} monthly rate. Subject to commercial confirmation.`,
    cashPrice: 'Cash price',
    cashSelectPrompt: 'Select a lot to view its cash price.',
    cashPendingLot: 'The cash price for this lot is pending confirmation. You can request a quote on WhatsApp.',
    cashNote: 'Single cash payment with no interest, equal to the final list price.',
    summary: 'Your payment summary',
    monthly: 'Monthly payment',
    total: 'Total payable',
    balance: 'Financed balance',
    rate: 'Monthly rate',
    interest: 'Interest',
    quote: 'Request a quote on WhatsApp',
    quoteSelectNote: 'Select a lot to request your quote on WhatsApp.',
    quoteNote: 'WhatsApp will open a draft with your financing estimate. You can review it before sending.',
    viewSummary: 'View summary',
  },
};

function buildQuoteMessage({ idioma, copy, lot, areaText, mode, priceText, financing, downPaymentPercent, termMonths, money }) {
  const isEs = idioma === 'es';
  const lines = [
    isEs
      ? 'Hola, quiero solicitar una cotización de Valle Sereno - Etapa 1.'
      : 'Hello, I would like to request a quote for Valle Sereno - Stage 1.',
    `${copy.lotLabel(lot)} · ${areaText}`,
    `${copy.payment}: ${mode === 'finance' ? copy.finance : copy.cash}`,
  ];

  if (mode === 'finance') {
    if (financing) {
      lines.push(
        `${copy.price}: ${priceText}`,
        `${copy.initial}: ${money.format(financing.downPayment)} (${financing.downPaymentPercent}%)`,
        `${copy.balance}: ${money.format(financing.financedBalance)}`,
        `${copy.term}: ${copy.termSummary(financing.termMonths)}`,
        `${copy.monthly} (${isEs ? 'estimada' : 'est.'}): ${money.format(financing.monthlyPayment)}`,
        `${copy.total} (${isEs ? 'estimado' : 'est.'}): ${money.format(financing.totalPayable)}`,
      );
    } else {
      lines.push(
        `${copy.price}: ${copy.pending}`,
        `${copy.initial}: ${downPaymentPercent}%`,
        `${copy.term}: ${copy.termSummary(termMonths)}`,
      );
    }
  } else {
    lines.push(
      priceText !== copy.pending
        ? `${copy.cashPrice} (${isEs ? 'total a pagar' : 'total payable'}): ${priceText}`
        : `${copy.cashPrice}: ${copy.pending}`,
    );
  }

  return lines.join('\n');
}

function findLots(query) {
  const text = query.trim().toLowerCase();
  const sectorMatch = text.match(/\bsector\s*(\d+)\b/);
  const term = (sectorMatch ? text.replace(sectorMatch[0], '') : text).trim().replace(/^(?:lote|lot)\s*/, '');
  const matches = stage1Catalogue.lots.filter(({ id, sector }) => (
    (!sectorMatch || sector === Number(sectorMatch[1]))
    && (id.includes(term) || String(Number(id)).includes(term))
  ));
  const exact = getStage1Lot(term);

  return exact && matches.includes(exact) ? [exact, ...matches.filter((lot) => lot !== exact)] : matches;
}

function LotSearch({ lot, onSelect, copy, formatPrice, formatArea }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const search = useRef(null);
  const trigger = useRef(null);
  const input = useRef(null);
  const results = useRef(null);
  const matches = open ? findLots(query) : [];

  useEffect(() => {
    if (!open) return undefined;

    input.current?.focus();
    function closeOutside(event) {
      if (!search.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function choose(id) {
    onSelect(id);
    setOpen(false);
    trigger.current?.focus();
  }

  function handleKeys(event) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }

    if (event.target === input.current && event.key === 'Enter' && matches.length) {
      event.preventDefault();
      choose(matches[0].id);
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const buttons = Array.from(results.current.querySelectorAll('button'));
    const index = buttons.indexOf(event.target);
    if (index === -1 && event.target !== input.current) return;

    event.preventDefault();
    if (index === 0 && event.key === 'ArrowUp') input.current?.focus();
    else buttons[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
  }

  return (
    <div
      className="vs-finance__search"
      ref={search}
      onKeyDown={handleKeys}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <span className="vs-finance__label" id="valle-finance-inventory">{copy.inventory}</span>
      <button
        className="vs-finance__search-trigger"
        ref={trigger}
        type="button"
        aria-labelledby="valle-finance-inventory valle-finance-current-lot"
        aria-expanded={open}
        aria-controls="valle-finance-search-popup"
        onClick={() => {
          if (!open) setQuery('');
          setOpen(!open);
        }}
      >
        <span id="valle-finance-current-lot">{lot ? copy.lotLabel(lot) : copy.selectLot}</span>
        <FiSearch aria-hidden="true" />
      </button>
      <div className="vs-finance__search-popup" id="valle-finance-search-popup" hidden={!open}>
        <label className="vs-finance__label" htmlFor="valle-finance-lot-search">{copy.search}</label>
        <input
          type="search"
          id="valle-finance-lot-search"
          ref={input}
          placeholder={copy.example}
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="vs-finance__search-count" role="status">{copy.count(matches.length)}</p>
        <div className="vs-finance__results" ref={results} role="group" aria-label={copy.results}>
          {matches.map((item) => (
            <button key={item.id} type="button" aria-current={item.id === lot?.id || undefined} onClick={() => choose(item.id)}>
              <strong>{copy.lotLabel(item)}</strong>
              <small>{formatArea(item.areaM2)} · {formatPrice(item.id, copy.pricePending)}</small>
            </button>
          ))}
          {!matches.length && <p>{copy.noResults}</p>}
        </div>
      </div>
    </div>
  );
}

export default function CalculadoraValleSereno() {
  const { idioma, t } = useIdioma();
  const { openWhatsApp } = useWhatsApp();
  const copy = texts[idioma];
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState('finance');
  const [customDownPaymentPercent, setCustomDownPaymentPercent] = useState(null);
  const [downPaymentDraft, setDownPaymentDraft] = useState(null);
  const [termMonths, setTermMonths] = useState(STAGE1_FINANCING_RULES.defaultTermMonths);
  const summary = useRef(null);
  const lotId = searchParams.get('lote');
  const lot = getStage1Lot(lotId);
  const number = new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 2 });
  const money = new Intl.NumberFormat(copy.locale, {
    style: 'currency', currency: stage1Catalogue.currency, currencyDisplay: 'code', maximumFractionDigits: 0,
  });
  const rateFormatter = new Intl.NumberFormat(copy.locale, {
    style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const financed = mode === 'finance';
  const minDownPaymentPercent = getMinDownPaymentPercent(lot?.sector);
  const maxDownPaymentPercent = STAGE1_FINANCING_RULES.maxDownPaymentPercent;
  const downPaymentPercent = clampDownPaymentPercent(
    customDownPaymentPercent ?? minDownPaymentPercent,
    lot?.sector,
  );
  const downPaymentPresets = Array.from(new Set([minDownPaymentPercent, 20, 30, 50]));
  const listPrice = lot ? getStage1ListPrice(lot.id) : null;
  const financing = financed && lot && listPrice !== null
    ? calculateStage1Financing({
      listPrice,
      sector: lot.sector,
      downPaymentPercent,
      termMonths,
    })
    : null;
  const rateText = rateFormatter.format(STAGE1_FINANCING_RULES.monthlyRate);
  const cashTotal = lot && listPrice !== null ? money.format(listPrice) : emptyAmount;
  const paymentNote = financed
    ? (!lot ? copy.financeSelectPrompt : financing ? copy.financeNote(rateText) : copy.financePendingLot)
    : (!lot ? copy.cashSelectPrompt : listPrice !== null ? copy.cashNote : copy.cashPendingLot);
  const areaText = lot ? `${number.format(lot.areaM2)} m²` : emptyAmount;
  const price = lot ? (listPrice === null ? copy.pending : money.format(listPrice)) : emptyAmount;
  const availability = lot ? copy.availability[lot.availability] ?? copy.pending : emptyAmount;
  const details = financed ? [
    [copy.price, price],
    [copy.initial, financing ? `${money.format(financing.downPayment)} (${financing.downPaymentPercent}%)` : lot ? `${downPaymentPercent}%` : emptyAmount],
    [copy.balance, financing ? money.format(financing.financedBalance) : emptyAmount],
    [copy.term, copy.termSummary(termMonths)],
    [copy.rate, rateText],
    [copy.interest, financing ? money.format(financing.totalInterest) : emptyAmount],
  ] : [
    [copy.price, price],
    [copy.payment, copy.cash],
    [copy.interest, lot && listPrice !== null ? money.format(0) : emptyAmount],
    [copy.availabilityLabel, availability],
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${copy.calculator} | Valle Sereno`;
    return () => { document.title = previousTitle; };
  }, [copy.calculator]);

  function formatPrice(id, fallback) {
    const amount = getStage1ListPrice(id);
    return amount === null ? fallback : money.format(amount);
  }

  function applyDownPayment(value) {
    const next = clampDownPaymentPercent(value, lot?.sector);
    setCustomDownPaymentPercent(next === minDownPaymentPercent ? null : next);
    setDownPaymentDraft(null);
  }

  function handleDownPaymentInputChange(event) {
    const raw = event.target.value;
    setDownPaymentDraft(raw);
    if (raw === '') return;

    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= minDownPaymentPercent && parsed <= maxDownPaymentPercent) {
      setCustomDownPaymentPercent(parsed === minDownPaymentPercent ? null : parsed);
    }
  }

  function commitDownPaymentDraft() {
    if (downPaymentDraft === null) return;
    if (downPaymentDraft.trim() === '') {
      setDownPaymentDraft(null);
      return;
    }
    applyDownPayment(downPaymentDraft);
  }

  function selectLot(id) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('lote', id);
    setDownPaymentDraft(null);
    setSearchParams(nextParams, { replace: true });
  }

  function handleQuote() {
    if (!lot) return;
    openWhatsApp(buildQuoteMessage({
      idioma,
      copy,
      lot,
      areaText,
      mode,
      priceText: price,
      financing,
      downPaymentPercent,
      termMonths,
      money,
    }));
  }

  function goToSummary() {
    summary.current?.scrollIntoView({ block: 'start' });
    summary.current?.focus({ preventScroll: true });
  }

  return (
    <div className="vs-finance-page">
      <Header />
      <BreadcrumbSimple items={[
        { label: t.breadcrumb?.inicio || t.header?.inicio, href: '/' },
        { label: 'Valle Sereno', href: projectPath },
        { label: copy.calculator, href: `${projectPath}/calculadora` },
      ]} />
      <main className="vs-finance" aria-labelledby="valle-finance-title">
        <header className="vs-finance__heading">
          <div>
            <p className="vs-finance__project">Valle Sereno</p>
            <h1 id="valle-finance-title">{copy.title}</h1>
          </div>
          <Link className="vs-finance__back" to={`${projectPath}${mapEnabled ? '#mapa-interactivo' : '#lotes'}`}>
            <FiArrowLeft aria-hidden="true" />
            {mapEnabled ? copy.map : copy.back}
          </Link>
        </header>

        {lotId && !lot && <p className="vs-finance__warning" role="status">{copy.invalidLot}</p>}

        <div className="vs-finance__layout">
          <div className="vs-finance__config">
            <section className="vs-finance__section" aria-labelledby="valle-finance-select-title">
              <h2 id="valle-finance-select-title"><FiHome aria-hidden="true" />{copy.selectLot}</h2>
              <div className="vs-finance__lot-row">
                <LotSearch
                  lot={lot}
                  onSelect={selectLot}
                  copy={copy}
                  formatPrice={formatPrice}
                  formatArea={(area) => `${number.format(area)} m²`}
                />
                <dl className="vs-finance__lot-data" aria-live="polite">
                  <div><dt>{copy.area}</dt><dd>{lot ? `${number.format(lot.areaM2)} m²` : emptyAmount}</dd></div>
                  <div><dt>{copy.price}</dt><dd>{price}</dd></div>
                </dl>
              </div>
              {lot && <p className="vs-finance__availability">{availability}</p>}
            </section>

            <section className="vs-finance__section" aria-labelledby="valle-finance-mode-title">
              <h2 id="valle-finance-mode-title"><FiSliders aria-hidden="true" />{copy.configure}</h2>
              <div className="vs-finance__mode-row">
                <span className="vs-finance__label" id="valle-finance-mode-label">{copy.payment}</span>
                <div className="vs-finance__modes" role="group" aria-labelledby="valle-finance-mode-label">
                  <button type="button" aria-pressed={!financed} onClick={() => setMode('cash')}>{copy.cash}</button>
                  <button type="button" aria-pressed={financed} onClick={() => setMode('finance')}>{copy.finance}</button>
                </div>
              </div>
              {financed && (
                <div className="vs-finance__controls">
                  <div className="vs-finance__field">
                    <div className="vs-finance__field-head">
                      <label className="vs-finance__label" htmlFor="valle-finance-initial-range">{copy.initial}</label>
                      <span className="vs-finance__field-value" aria-live="polite">
                        {downPaymentPercent}%{financing ? ` · ${money.format(financing.downPayment)}` : ''}
                      </span>
                    </div>
                    <p className="vs-finance__field-hint">
                      {lot
                        ? copy.initialHintLot(minDownPaymentPercent, maxDownPaymentPercent, lot.sector)
                        : copy.initialHintDefault(maxDownPaymentPercent)}
                    </p>
                    <div className="vs-finance__range-row">
                      <input
                        id="valle-finance-initial-range"
                        type="range"
                        min={minDownPaymentPercent}
                        max={maxDownPaymentPercent}
                        step={1}
                        value={downPaymentPercent}
                        onChange={(event) => applyDownPayment(event.target.value)}
                      />
                      <div className="vs-finance__percent-input">
                        <input
                          type="number"
                          inputMode="numeric"
                          aria-label={copy.initialInputLabel}
                          min={minDownPaymentPercent}
                          max={maxDownPaymentPercent}
                          step={1}
                          value={downPaymentDraft ?? String(downPaymentPercent)}
                          onChange={handleDownPaymentInputChange}
                          onBlur={commitDownPaymentDraft}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              commitDownPaymentDraft();
                            }
                          }}
                        />
                        <span aria-hidden="true">%</span>
                      </div>
                    </div>
                    <div className="vs-finance__presets" role="group" aria-label={copy.initial}>
                      {downPaymentPresets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          aria-pressed={downPaymentPercent === preset}
                          onClick={() => applyDownPayment(preset)}
                        >
                          {preset}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vs-finance__field">
                    <span className="vs-finance__label" id="valle-finance-term-label">{copy.term}</span>
                    <div className="vs-finance__terms" role="group" aria-labelledby="valle-finance-term-label">
                      {STAGE1_FINANCING_RULES.termOptionsMonths.map((months) => (
                        <button
                          key={months}
                          type="button"
                          aria-pressed={termMonths === months}
                          onClick={() => setTermMonths(months)}
                        >
                          <strong>{copy.termYears(months / 12)}</strong>
                          <small>{copy.termMonthsShort(months)}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <p className="vs-finance__notice" aria-live="polite">{paymentNote}</p>
            </section>
          </div>

          <section
            className="vs-finance__summary"
            id="valle-finance-summary"
            aria-labelledby="valle-finance-summary-title"
            tabIndex={-1}
            ref={summary}
          >
            <h2 id="valle-finance-summary-title"><FiList aria-hidden="true" />{copy.summary}</h2>
            <dl className="vs-finance__metrics" aria-live="polite">
              <div>
                <dt>{financed ? copy.monthly : copy.cashPrice}</dt>
                <dd>{financed ? (financing ? money.format(financing.monthlyPayment) : emptyAmount) : price}</dd>
              </div>
              <div>
                <dt>{copy.total}</dt>
                <dd>{financed ? (financing ? money.format(financing.totalPayable) : emptyAmount) : cashTotal}</dd>
              </div>
            </dl>
            <dl className="vs-finance__breakdown">
              {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className="vs-finance__quote">
              <button
                type="button"
                disabled={!lot}
                aria-describedby="valle-finance-quote-note"
                onClick={handleQuote}
              >
                {copy.quote}<FiArrowUpRight aria-hidden="true" />
              </button>
              <p id="valle-finance-quote-note">{lot ? copy.quoteNote : copy.quoteSelectNote}</p>
            </div>
          </section>
        </div>

        <aside className="vs-finance__dock" aria-label={copy.summary}>
          <div><span>{copy.price}</span><strong>{price}</strong></div>
          <div>
            <span>{financed ? copy.monthly : copy.total}</span>
            <strong>{financed ? (financing ? money.format(financing.monthlyPayment) : emptyAmount) : cashTotal}</strong>
          </div>
          <button type="button" onClick={goToSummary} aria-controls="valle-finance-summary">
            {copy.viewSummary}<FiArrowDown aria-hidden="true" />
          </button>
        </aside>
      </main>
      <Footer />
    </div>
  );
}
