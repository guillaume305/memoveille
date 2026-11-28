import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Frame from './Frame.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Frame',
  component: Frame,
  args: {
    style: 'max-inline-size: 32rem',
    slots: {
      default:
        '<img src="/favicon.svg" alt="Logo de démonstration" width="64" height="64" />',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'Media cropped to the chosen aspect ratio. The local logo serves as a visual reference.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Square: Story = {
  name: 'Format carré',
  args: { style: 'max-inline-size: 24rem; --frame-ratio: 1' },
};
