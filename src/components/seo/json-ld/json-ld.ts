import type { Thing } from 'schema-dts';

/** A Schema.org entity, or related entities collected into one @graph. */
export type JsonLdNode = Extract<Thing, object>;
export type JsonLdData = JsonLdNode | readonly JsonLdNode[];

function isGraph(data: JsonLdData): data is readonly JsonLdNode[] {
  return Array.isArray(data);
}

/** Server-only: escape raw-text HTML delimiters without changing the JSON data. */
export function serializeJsonLd(data: JsonLdData): string | undefined {
  if (isGraph(data) && data.length === 0) return undefined;

  const schema = isGraph(data)
    ? { '@context': 'https://schema.org', '@graph': data }
    : { ...data, '@context': 'https://schema.org' };

  return JSON.stringify(schema)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
