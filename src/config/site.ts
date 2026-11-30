import type { SocialImage } from '@/components/seo/metadata/metadata';

interface SiteConfig {
  name: string;
  description: string;
  language: string;
  socialImage?: SocialImage;
}

export const site: SiteConfig = {
  name: 'MémoVeille',
  description:
    'Rappels de médicaments par appel ou texto, avec vos mots. Si votre proche ne confirme pas, on vous prévient. Rien à installer. 15 jours gratuits.',
  language: 'fr-CA',
  // Add socialImage with a real asset and its alt text before publishing.
};
