// Add representative page templates here; the 404 page is not a performance target.
export const routes = ['/'];
export const numberOfRuns = 3;

// Lighthouse reports milliseconds, unitless CLS, a 0–1 score and transferred bytes.
export const budgets = {
  performance: { min: 0.9 },
  lcp: { max: 2500 },
  cls: { max: 0.1 },
  tbt: { max: 200 },
  scriptBytes: { max: 100_000 },
  stylesheetBytes: { max: 100_000 },
  totalBytes: { max: 500_000 },
};
