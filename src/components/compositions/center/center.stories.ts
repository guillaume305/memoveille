import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Center from './Center.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Center',
  component: Center,
  args: {
    style: '--center-max: 65ch',
    slots: {
      default:
        '<div class="box"><h2>Une mesure confortable</h2><p>Ce texte reste centré dans une colonne de lecture, même lorsque la fenêtre devient très large.</p></div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'A centered reading column with a maximum width and side gutters.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Narrow: Story = {
  name: 'Colonne étroite',
  args: { style: '--center-max: 35ch' },
};
