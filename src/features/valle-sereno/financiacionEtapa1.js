export const STAGE1_FINANCING_RULES = {
  monthlyRate: 0.01331879,
  minDownPaymentBySector: {
    1: 15,
    2: 10,
    3: 10,
  },
  defaultMinDownPaymentPercent: 10,
  maxDownPaymentPercent: 90,
  termOptionsMonths: [12, 24, 36, 48, 60, 72, 84, 96],
  defaultTermMonths: 96,
};

export function getMinDownPaymentPercent(sector) {
  return STAGE1_FINANCING_RULES.minDownPaymentBySector[sector]
    ?? STAGE1_FINANCING_RULES.defaultMinDownPaymentPercent;
}

export function clampDownPaymentPercent(percent, sector) {
  const min = getMinDownPaymentPercent(sector);
  const max = STAGE1_FINANCING_RULES.maxDownPaymentPercent;
  const numeric = Number(percent);
  if (!Number.isFinite(numeric)) return min;

  return Math.min(max, Math.max(min, Math.round(numeric)));
}

export function calculateStage1Financing({ listPrice, sector, downPaymentPercent, termMonths }) {
  if (
    !Number.isFinite(listPrice)
    || listPrice <= 0
    || !STAGE1_FINANCING_RULES.termOptionsMonths.includes(termMonths)
  ) {
    return null;
  }

  const minDownPaymentPercent = getMinDownPaymentPercent(sector);
  const appliedDownPaymentPercent = clampDownPaymentPercent(downPaymentPercent, sector);
  const downPayment = listPrice * (appliedDownPaymentPercent / 100);
  const financedBalance = listPrice - downPayment;
  const { monthlyRate } = STAGE1_FINANCING_RULES;
  const growth = (1 + monthlyRate) ** termMonths;
  const monthlyPayment = monthlyRate === 0
    ? financedBalance / termMonths
    : (financedBalance * monthlyRate * growth) / (growth - 1);
  const totalPayable = downPayment + monthlyPayment * termMonths;
  const totalInterest = totalPayable - listPrice;

  return {
    minDownPaymentPercent,
    downPaymentPercent: appliedDownPaymentPercent,
    downPayment,
    financedBalance,
    termMonths,
    monthlyRate,
    monthlyPayment,
    totalPayable,
    totalInterest,
  };
}
