import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Switcher from './Switcher.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Switcher',
  component: Switcher,
  args: {
    slots: {
      default:
        '<div class="box">Découvrir</div><div class="box">Composer</div><div class="box">Publier</div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'All children switch together from a row to a stack based on the available width.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Narrow: Story = {
  name: 'Dans un espace étroit',
  args: { style: 'max-inline-size: 28rem' },
};
