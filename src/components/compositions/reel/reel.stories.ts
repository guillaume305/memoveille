import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import type { CompositionProps } from '../types';
import Reel from './Reel.astro';

type Args = CompositionProps & { slots: { default: string } };

const meta = {
  title: 'Compositions/Reel',
  component: Reel,
  args: {
    role: 'region',
    'aria-label': 'Projets récents',
    tabindex: 0,
    slots: {
      default:
        '<div class="box"><h2>Projet 1</h2><p>Une carte de la collection.</p></div><div class="box"><h2>Projet 2</h2><p>Une carte de la collection.</p></div><div class="box"><h2>Projet 3</h2><p>Une carte de la collection.</p></div><div class="box"><h2>Projet 4</h2><p>Une carte de la collection.</p></div><div class="box"><h2>Projet 5</h2><p>Une carte de la collection.</p></div><div class="box"><h2>Projet 6</h2><p>Une carte de la collection.</p></div>',
    },
  },
  argTypes: { style: { control: 'text' }, slots: { control: 'object' } },
  parameters: {
    docs: {
      description: {
        component: 'A keyboard-accessible scrolling row with a named region.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const CompactItems: Story = {
  name: 'Éléments compacts',
  args: { style: '--reel-item-size: 12rem' },
};
