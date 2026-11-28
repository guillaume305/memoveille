export interface SocialImage {
  /** Absolute HTTP(S) URL or path from the origin, including Astro's base. */
  src: string;
  alt: string;
  width?: number;
  height?: number;
  type?: string;
}

/** Never resolve public metadata against the development/request origin. */
export function resolveSeoUrl(
  value: string | URL,
  site: URL | undefined,
): URL | undefined {
  const input = value.toString();
  const isPath = input.startsWith('/') && !input.startsWith('//');
  if (isPath && !site) return undefined;

  const url = isPath ? new URL(input, site) : new URL(input);
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error('SEO URLs must use HTTP(S) without credentials.');
  }
  return url;
}

export function getCanonicalUrl({
  pathname,
  site,
  canonical,
  noindex = false,
}: {
  pathname: string;
  site: URL | undefined;
  canonical?: string | URL | undefined;
  noindex?: boolean;
}): string | undefined {
  if (noindex) return undefined;
  const url = resolveSeoUrl(canonical ?? pathname, site);
  if (!url) return undefined;
  url.hash = '';
  return url.href;
}
