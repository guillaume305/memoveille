import { chromium, expect, test } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import process from 'node:process';
import { attachReport } from '../helpers/report';
import { budgets, numberOfRuns, routes } from './config';

type Measurements = Record<keyof typeof budgets, number>;

function requiredNumber(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Mesure Lighthouse absente ou invalide : ${label}`);
  }
  return value;
}

for (const route of routes) {
  test(`mobile performance budgets on ${route}`, async ({
    baseURL,
  }, testInfo) => {
    if (!baseURL)
      throw new Error('Une baseURL est nécessaire pour Lighthouse.');
    const chrome = await launch({
      chromePath: process.env['CHROME_PATH'] || chromium.executablePath(),
      // Match Playwright's Chromium sandbox setting on hosted CI runners.
      chromeFlags: [
        '--headless',
        ...(process.env['CI'] ? ['--no-sandbox'] : []),
      ],
      logLevel: 'silent',
    });
    const samples: Measurements[] = [];
    try {
      for (let run = 1; run <= numberOfRuns; run++) {
        const result = await lighthouse(new URL(route, baseURL).href, {
          port: chrome.port,
          output: 'html',
          onlyCategories: ['performance'],
          formFactor: 'mobile',
          throttlingMethod: 'simulate',
          logLevel: 'error',
        });
        if (!result) throw new Error('Lighthouse n’a produit aucun résultat.');
        await attachReport(
          testInfo,
          `lighthouse-${run}.html`,
          typeof result.report === 'string'
            ? result.report
            : result.report.join('\n'),
          'text/html',
        );
        await attachReport(
          testInfo,
          `lighthouse-${run}.json`,
          JSON.stringify(result.lhr, null, 2),
          'application/json',
        );
        if (result.lhr.runtimeError) {
          throw new Error(result.lhr.runtimeError.message);
        }
        const { audits, categories } = result.lhr;
        const resources = audits['resource-summary']?.details;
        if (resources?.type !== 'table')
          throw new Error('Résumé des ressources Lighthouse absent.');
        function bytes(type: string) {
          const item =
            resources?.type === 'table'
              ? resources.items.find((entry) => entry['resourceType'] === type)
              : undefined;
          return requiredNumber(item?.['transferSize'], `${type} bytes`);
        }
        samples.push({
          performance: requiredNumber(
            categories['performance']?.score,
            'score',
          ),
          lcp: requiredNumber(
            audits['largest-contentful-paint']?.numericValue,
            'LCP',
          ),
          cls: requiredNumber(
            audits['cumulative-layout-shift']?.numericValue,
            'CLS',
          ),
          tbt: requiredNumber(
            audits['total-blocking-time']?.numericValue,
            'TBT',
          ),
          scriptBytes: bytes('script'),
          stylesheetBytes: bytes('stylesheet'),
          totalBytes: bytes('total'),
        });
      }
    } finally {
      chrome.kill();
    }

    const medians = Object.fromEntries(
      Object.keys(budgets).map((key) => {
        const metric = key as keyof Measurements;
        const sorted = samples
          .map((sample) => sample[metric])
          .sort((a, b) => a - b);
        return [
          metric,
          (requiredNumber(sorted[Math.floor((sorted.length - 1) / 2)], metric) +
            requiredNumber(sorted[Math.floor(sorted.length / 2)], metric)) /
            2,
        ];
      }),
    );
    await attachReport(
      testInfo,
      'performance-summary.json',
      JSON.stringify({ route, budgets, medians, samples }, null, 2),
      'application/json',
    );
    for (const [metric, budget] of Object.entries(budgets)) {
      const value = requiredNumber(medians[metric], metric);
      if ('min' in budget)
        expect
          .soft(value, `${metric} ≥ ${budget.min}`)
          .toBeGreaterThanOrEqual(budget.min);
      if ('max' in budget)
        expect
          .soft(value, `${metric} ≤ ${budget.max}`)
          .toBeLessThanOrEqual(budget.max);
    }
  });
}
