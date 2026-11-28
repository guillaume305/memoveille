import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect } from 'storybook/test';
import AccordionStory from './AccordionStory.astro';
import './accordion.css';

interface Args {
  firstOpen?: boolean;
  exclusive?: boolean;
}

const meta = {
  title: 'UI/Accordion',
  component: AccordionStory,
  args: { firstOpen: false, exclusive: false },
  argTypes: {
    firstOpen: { control: 'boolean' },
    exclusive: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native details/summary accordion. Without a shared name, multiple items can remain open.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Closed: Story = { name: 'Fermé' };
export const FirstOpen: Story = {
  name: 'Premier élément ouvert',
  args: { firstOpen: true },
};
export const Exclusive: Story = {
  name: 'Ouverture exclusive',
  args: { firstOpen: true, exclusive: true },
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByText('Comment démarrer ?');
    const second = canvas.getByText('Comment personnaliser les couleurs ?');
    await expect(first.closest('details')).toHaveAttribute('open');
    await userEvent.click(second);
    await expect(second.closest('details')).toHaveAttribute('open');
    await expect(first.closest('details')).not.toHaveAttribute('open');
  },
};
