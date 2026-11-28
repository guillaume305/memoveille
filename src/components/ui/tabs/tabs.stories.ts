import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect } from 'storybook/test';
import TabsStory from './TabsStory.astro';
import './tabs.css';

interface TabsArgs {
  defaultPanel?: 'overview' | 'details';
}

const meta = {
  title: 'UI/Tabs',
  component: TabsStory,
  // Nested Astro scripts are not collected by the static Storybook renderer.
  beforeEach: async () => {
    await import('./tabs');
  },
  args: { defaultPanel: 'overview' },
  argTypes: {
    defaultPanel: { control: 'select', options: ['overview', 'details'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A composition of the actual Tabs components. Arrow keys move focus; Enter or Space activates the panel.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, TabsArgs>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, TabsArgs>;

export const KeyboardNavigation: Story = {
  name: 'Navigation clavier',
  play: async ({ canvas, userEvent }) => {
    const overview = await canvas.findByRole('tab', { name: 'Présentation' });
    const details = canvas.getByRole('tab', { name: 'Détails' });
    await userEvent.click(overview);
    await userEvent.keyboard('{ArrowRight}');
    await expect(details).toHaveFocus();
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(
      canvas.getByRole('tabpanel', { name: 'Détails' }),
    ).toBeVisible();
    await expect(overview).toHaveAttribute('aria-selected', 'false');
  },
};

export const DetailsInitiallyActive: Story = {
  name: 'Détails actifs au départ',
  args: { defaultPanel: 'details' },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('tab', { name: 'Détails' }),
    ).toHaveAttribute('aria-selected', 'true');
    await expect(
      canvas.getByRole('tabpanel', { name: 'Détails' }),
    ).toBeVisible();
  },
};
