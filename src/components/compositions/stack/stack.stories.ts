import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Stack from './Stack.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Stack',
  component: Stack,
  args: {
    slots: {
      default:
        '<div class="box">Premier bloc</div><div class="box">Deuxième bloc</div><div class="box">Troisième bloc</div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component: 'Blocks stacked vertically with consistent spacing.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Compact: Story = {
  name: 'Espacement compact',
  args: { style: '--stack-space: var(--space-s)' },
};
