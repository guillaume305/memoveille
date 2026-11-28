import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Cluster from './Cluster.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Cluster',
  component: Cluster,
  args: {
    slots: {
      default:
        '<span class="box">Astro</span><span class="box">TypeScript</span><span class="box">CSS</span><span class="box">Accessibilité</span>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'Items arranged in a row that wrap to fit the available space.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Spread: Story = {
  name: 'Répartition espacée',
  args: { style: '--cluster-justify: space-between' },
};
