import type { HTMLAttributes } from 'astro/types';

/** Shared HTML attributes only; every composition renders its own element. */
export type CompositionProps = HTMLAttributes<'div'> & {
  as?:
    | 'div'
    | 'section'
    | 'article'
    | 'aside'
    | 'header'
    | 'footer'
    | 'nav'
    | 'ul'
    | 'ol';
};
