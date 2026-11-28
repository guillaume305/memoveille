import { readdirSync } from 'node:fs';

export function builtRoutes() {
  return readdirSync('dist', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) =>
      `/${file.replaceAll('\\', '/')}`.replace(/\/index\.html$/, '/'),
    )
    .sort();
}
