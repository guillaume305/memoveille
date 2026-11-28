import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Sidebar from './Sidebar.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Sidebar',
  component: Sidebar,
  args: {
    slots: {
      default:
        '<div class="box"><h2>Navigation</h2><p>La colonne latérale.</p></div><div class="box"><h2>Contenu principal</h2><p>Cette zone utilise l’espace disponible.</p></div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component:
          'Two children: the sidebar, followed by the main content. They stack when space runs out.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Narrow: Story = {
  name: 'Dans un espace étroit',
  args: { style: 'max-inline-size: 28rem; --sidebar-size: 12rem' },
};
