import type { SocialImage } from '@/components/seo/metadata/metadata';

interface SiteConfig {
  name: string;
  description: string;
  language: string;
  socialImage?: SocialImage;
}

export const site: SiteConfig = {
  name: 'Atelier',
  description:
    'Une base Astro pour composer des sites durables avec les standards du Web.',
  language: 'fr-CA',
  // Add socialImage with a real asset and its alt text before publishing.
};
