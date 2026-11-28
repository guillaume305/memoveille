import type { APIRequestContext, Page } from '@playwright/test';

interface Reference {
  href: string;
  element: string;
  checkFragment: boolean;
}

interface DocumentData {
  base: string | null;
  anchors: string[];
  references: Reference[];
}

interface Target {
  url: string;
  status?: number;
  document?: DocumentData;
  error?: string;
  external?: boolean;
  fragment?: string | undefined;
}

interface LinkProblem {
  source: string;
  href: string;
  reason: string;
}

export async function checkLinks({
  page,
  request,
  origin,
  routes,
  siteURL,
}: {
  page: Page;
  request: APIRequestContext;
  origin: string;
  routes: string[];
  siteURL?: string | undefined;
}) {
  const localOrigin = new URL(origin).origin;
  const siteOrigin = siteURL ? new URL(siteURL).origin : localOrigin;
  const cache = new Map<string, Promise<Target>>();
  const external = new Set<string>();
  const problems: LinkProblem[] = [];

  function localURL(url: URL): URL | undefined {
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin === siteOrigin || url.origin === localOrigin) {
      return new URL(`${url.pathname}${url.search}${url.hash}`, localOrigin);
    }
    external.add(url.href);
    return undefined;
  }

  async function parse(html: string): Promise<DocumentData> {
    return page.evaluate((markup) => {
      // Parse the server HTML without executing scripts or loading its resources.
      const document = new DOMParser().parseFromString(markup, 'text/html');
      const attributes = [
        ['a[href], area[href], link[href]', 'href'],
        [
          'script[src], img[src], source[src], video[src], audio[src], iframe[src]',
          'src',
        ],
        ['video[poster]', 'poster'],
        ['object[data]', 'data'],
      ] as const;
      return {
        base:
          document.querySelector('base[href]')?.getAttribute('href') ?? null,
        anchors: [
          ...Array.from(
            document.querySelectorAll('[id]'),
            (element) => element.id,
          ),
          ...Array.from(
            document.querySelectorAll('a[name]'),
            (element) => element.getAttribute('name') ?? '',
          ),
        ],
        references: attributes.flatMap(([selector, attribute]) =>
          Array.from(document.querySelectorAll(selector), (element) => ({
            href: element.getAttribute(attribute) ?? '',
            element: element.localName,
            checkFragment: ['a', 'area'].includes(element.localName),
          })),
        ),
      };
    }, html);
  }

  async function fetchTarget(initial: URL): Promise<Target> {
    let url = initial;
    let fragment: string | undefined;
    const visited = new Set<string>();
    for (let redirects = 0; redirects <= 10; redirects++) {
      if (visited.has(url.href))
        return { url: url.href, error: 'Boucle de redirection' };
      visited.add(url.href);
      // Inspect redirects ourselves so the local audit never contacts a third party.
      const response = await request.get(url.href, {
        maxRedirects: 0,
        timeout: 10_000,
      });
      try {
        const status = response.status();
        if ([301, 302, 303, 307, 308].includes(status)) {
          const location = response.headers()['location'];
          if (!location)
            return { url: url.href, error: `HTTP ${status} sans Location` };
          const destination = localURL(new URL(location, url));
          if (!destination) return { url: url.href, external: true };
          if (location.includes('#')) fragment = destination.hash;
          destination.hash = '';
          url = destination;
          continue;
        }
        const target: Target = { url: url.href, status, fragment };
        if (response.headers()['content-type']?.includes('text/html')) {
          target.document = await parse(await response.text());
        }
        return target;
      } finally {
        await response.dispose();
      }
    }
    return { url: url.href, error: 'Plus de 10 redirections' };
  }

  function load(url: URL): Promise<Target> {
    const key = new URL(url);
    key.hash = '';
    let result = cache.get(key.href);
    if (!result) {
      result = fetchTarget(key).catch((error: unknown): Target => ({
        url: key.href,
        error: error instanceof Error ? error.message : String(error),
      }));
      cache.set(key.href, result);
    }
    return result;
  }

  function failure(target: Target, allow404 = false): string | undefined {
    if (target.error) return target.error;
    if (target.external) return;
    if (
      target.status === undefined ||
      target.status < 200 ||
      target.status >= 300
    ) {
      if (allow404 && target.status === 404) return;
      return `HTTP ${String(target.status)} (${target.url})`;
    }
    return undefined;
  }

  for (const route of routes) {
    const sourceURL = new URL(route, localOrigin);
    const source = await load(sourceURL);
    const sourceFailure = failure(source, route === '/404.html');
    if (sourceFailure || !source.document) {
      problems.push({
        source: route,
        href: route,
        reason: sourceFailure ?? 'Document HTML attendu',
      });
      continue;
    }
    for (const reference of source.document.references) {
      try {
        const base = new URL(source.document.base ?? source.url, source.url);
        const destination = localURL(new URL(reference.href, base));
        if (!destination) continue;
        const target = await load(destination);
        const sameDocument =
          destination.pathname === sourceURL.pathname &&
          destination.search === sourceURL.search;
        let reason = failure(target, route === '/404.html' && sameDocument);
        if (
          !reason &&
          reference.checkFragment &&
          target.document &&
          (target.fragment ?? destination.hash)
        ) {
          // Text fragments are browser search directives, not element IDs.
          const fragment = decodeURIComponent(
            (target.fragment ?? destination.hash).slice(1).split(':~:')[0] ??
              '',
          );
          if (
            fragment &&
            fragment.toLowerCase() !== 'top' &&
            !target.document.anchors.includes(fragment)
          ) {
            reason = `Ancre #${fragment} absente (${target.url})`;
          }
        }
        if (reason)
          problems.push({
            source: route,
            href: reference.href,
            reason: `<${reference.element}> : ${reason}`,
          });
      } catch (error) {
        problems.push({
          source: route,
          href: reference.href,
          reason: error instanceof Error ? error.message : String(error),
        });
      }
    }
  }

  return {
    pages: routes,
    checked: [...cache.keys()].sort(),
    external: [...external].sort(),
    problems,
  };
}
