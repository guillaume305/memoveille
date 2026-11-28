// Public paths, relative to Astro's base. A trailing slash is optional.
// These pages receive noindex and are excluded from the sitemap.
export const noindexPaths: readonly string[] = ['/404', '/404.html'];

export function isNoindexPath(pathname: string, base = '/'): boolean {
  const basePath = `${base.replace(/\/$/, '')}/`;
  const path = pathname.startsWith(basePath)
    ? `/${pathname.slice(basePath.length)}`
    : pathname;
  const normalized = path.replace(/\/$/, '') || '/';
  return noindexPaths.some(
    (excluded) => (excluded.replace(/\/$/, '') || '/') === normalized,
  );
}
