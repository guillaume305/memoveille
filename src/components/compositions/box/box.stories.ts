import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Box from './Box.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Box',
  component: Box,
  args: {
    slots: {
      default:
        '<p>Un contenu encadré, avec une bordure et des coins arrondis.</p>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: { component: 'A box with adjustable padding.' },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Compact: Story = {
  name: 'Espacement compact',
  args: { style: '--box-padding: var(--space-s)' },
};
