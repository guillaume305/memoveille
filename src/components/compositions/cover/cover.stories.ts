import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import CoverStory from './CoverStory.astro';

interface Args {
  minHeight?: string;
}

const meta = {
  title: 'Compositions/Cover',
  component: CoverStory,
  args: { minHeight: '70svh' },
  argTypes: { minHeight: { control: 'text' } },
  parameters: {
    docs: {
      description: {
        component:
          'A central child marked with data-cover-center absorbs the available vertical space.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Compact: Story = {
  name: 'Hauteur compacte',
  args: { minHeight: '20rem' },
};
