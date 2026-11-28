import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import LinkButton from './LinkButton.astro';
import './button.css';

interface Args {
  href: string;
  variant?: 'primary' | 'secondary' | 'quiet';
  slots: { default: string };
}

const meta = {
  title: 'UI/LinkButton',
  component: LinkButton,
  args: {
    href: '#storybook-root',
    variant: 'primary',
    slots: { default: 'Découvrir le projet' },
  },
  argTypes: {
    href: { control: 'text' },
    variant: { control: 'select', options: ['primary', 'secondary', 'quiet'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native navigation link with the three Button variants. The demo link stays within the catalog.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Quiet: Story = { args: { variant: 'quiet' } };
