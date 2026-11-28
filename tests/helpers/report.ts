import type { TestInfo } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

export async function attachReport(
  testInfo: TestInfo,
  name: string,
  body: string,
  contentType: string,
) {
  // File attachments survive the list reporter and are available to CI artifacts.
  const path = testInfo.outputPath(name);
  await writeFile(path, body);
  await testInfo.attach(name, { path, contentType });
}
