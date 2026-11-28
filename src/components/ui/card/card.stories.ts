import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import CardStory from './CardStory.astro';
import './card.css';
import '../button/button.css';

interface Args {
  variant?: 'default' | 'accent';
}

const meta = {
  title: 'UI/Card',
  component: CardStory,
  args: { variant: 'default' },
  argTypes: { variant: { control: 'select', options: ['default', 'accent'] } },
  parameters: {
    docs: {
      description: {
        component:
          'The Root, Header, Body, and Footer parts compose a card without JavaScript.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = { name: 'Par défaut' };
export const Accent: Story = { args: { variant: 'accent' } };
