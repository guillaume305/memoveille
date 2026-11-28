import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import ContainerStory from './ContainerStory.astro';
import './container-story.css';

interface Args {
  maxWidth?: string;
}

const meta = {
  title: 'Compositions/Container',
  component: ContainerStory,
  args: { maxWidth: '60rem' },
  argTypes: { maxWidth: { control: 'text' } },
  parameters: {
    docs: {
      description: {
        component:
          'The container named layout lets its descendants respond to its width, independently of the viewport.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Wide: Story = { name: 'Conteneur large' };
export const Narrow: Story = {
  name: 'Conteneur étroit',
  args: { maxWidth: '28rem' },
};
