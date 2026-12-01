const DEFAULT_USD_TO_INR_RATE = 92;

export function getUsdToInrRate(): number {
  const raw =
    process.env.USD_TO_INR_RATE ??
    process.env.NEXT_PUBLIC_USD_TO_INR_RATE;

  if (!raw) return DEFAULT_USD_TO_INR_RATE;

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_USD_TO_INR_RATE;
}

export function convertUsdToInr(usdAmount: number, rate = getUsdToInrRate()): number {
  return Math.round(usdAmount * rate * 100) / 100;
}

export function convertUsdToPaise(usdAmount: number, rate = getUsdToInrRate()): number {
  return Math.round(usdAmount * rate * 100);
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
