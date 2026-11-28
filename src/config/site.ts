import type { SocialImage } from '@/components/seo/metadata/metadata';

interface SiteConfig {
  name: string;
  description: string;
  language: string;
  socialImage?: SocialImage;
}

export const site: SiteConfig = {
  name: 'MemoVeille',
  description:
    'Rappels automatiques par appel ou par texto pour aînés et personnes en perte de mémoire : médicaments, repas, rendez-vous. Alerte à un proche. 15 jours gratuits.',
  language: 'fr-CA',
  // Add socialImage with a real asset and its alt text before publishing.
};
