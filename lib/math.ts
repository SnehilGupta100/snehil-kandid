import { AOV, CARTS, INTERACTIONS, SHOWCASES } from "./data";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const pct = (n: number, d = 1) => (n * 100).toFixed(d) + "%";

export const BASE_RATE = INTERACTIONS / SHOWCASES;

/** Extra carts a week if `share` (0-1) of `shoppers` now tap a product. */
export function weeklyUpside(shoppers: number, share: number) {
  const taps = shoppers * share;
  const carts = taps * (CARTS / INTERACTIONS);
  return { taps, carts, value: carts * AOV };
}

export const targetRate = (shoppers: number, share: number) => (INTERACTIONS + shoppers * share) / SHOWCASES;

/** Weeks to detect base -> target at 95% confidence and 80% power, for a given split. */
export function weeksNeeded(target: number, split: number) {
  const d = target - BASE_RATE;
  if (d <= 0) return Infinity;
  const p = (target * split + BASE_RATE * (1 - split));
  const n = (7.85 * p * (1 - p) * (1 / split + 1 / (1 - split))) / (d * d);
  return Math.max(2, Math.ceil(n / SHOWCASES)); // never under two weeks, so weekday and weekend shoppers both count
}

// Fixed wobble, so the simulation is the same on every click. It averages out over time.
const WOBBLE = [0.03, -0.022, 0.018, -0.012, 0.009, -0.006, 0.004];

export function observed(week: number, target: number, split: number) {
  const nTest = Math.round(SHOWCASES * split * week);
  const nHold = SHOWCASES * week - nTest;
  const w = WOBBLE[Math.min(week, WOBBLE.length) - 1] ?? 0;
  const xTest = Math.round(nTest * (target + w));
  const xHold = Math.round(nHold * (BASE_RATE - w / 3));
  const ci = (x: number, n: number) => {
    const p = x / n;
    return { p, half: 1.96 * Math.sqrt((p * (1 - p)) / n), x, n };
  };
  const test = ci(xTest, nTest);
  const hold = ci(xHold, nHold);
  const diff = test.p - hold.p;
  const half = Math.sqrt(test.half ** 2 + hold.half ** 2);
  return { test, hold, diff, low: diff - half, high: diff + half };
}
