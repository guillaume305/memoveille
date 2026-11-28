import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Grid from './Grid.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Grid',
  component: Grid,
  args: {
    slots: {
      default:
        '<div class="box">Élément 1</div><div class="box">Élément 2</div><div class="box">Élément 3</div><div class="box">Élément 4</div><div class="box">Élément 5</div><div class="box">Élément 6</div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'An intrinsic grid that adjusts its column count to its width.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const WideColumns: Story = {
  name: 'Colonnes larges',
  args: { style: '--grid-min: 24rem' },
};
