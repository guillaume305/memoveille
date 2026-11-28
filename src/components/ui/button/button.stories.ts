import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect } from 'storybook/test';
import Button from './Button.astro';
// Make the Astro component's external stylesheet part of Storybook's client graph.
import './button.css';

interface ButtonArgs {
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  slots?: { default: string };
}

const meta = {
  title: 'UI/Button',
  component: Button,
  args: {
    variant: 'primary',
    disabled: false,
    slots: { default: 'Enregistrer' },
  },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'quiet'] },
    disabled: { control: 'boolean' },
    slots: { control: 'object' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native button for triggering an action. Use LinkButton for navigation.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, ButtonArgs>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, ButtonArgs>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Quiet: Story = { args: { variant: 'quiet' } };
export const Disabled: Story = {
  args: { disabled: true, slots: { default: 'Indisponible' } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Indisponible' }),
    ).toBeDisabled();
  },
};
