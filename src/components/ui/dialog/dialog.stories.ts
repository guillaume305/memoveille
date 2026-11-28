import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect, waitFor } from 'storybook/test';
import DialogStory from './DialogStory.astro';
import './dialog.css';
import '../button/button.css';

const meta = {
  title: 'UI/Dialog',
  component: DialogStory,
  // Initialize the real custom element in both dev and static Storybook previews.
  beforeEach: async () => {
    await import('./dialog');
  },
  parameters: {
    docs: {
      description: {
        component:
          'A composition of the actual Dialog components, with native opening, closing, and focus restoration to the trigger.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer>;

export default meta;
type Story = StoryAnnotations<AstroRenderer>;

export const OpenAndClose: Story = {
  name: 'Ouverture et fermeture',
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('link', { name: 'Ouvrir la fenêtre' });
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog'),
    );
    await userEvent.click(trigger);
    const dialog = await canvas.findByRole('dialog', {
      name: 'Une fenêtre accessible',
    });
    const close = canvas.getByRole('button', { name: 'Fermer la fenêtre' });
    await expect(dialog).toBeVisible();
    await expect(close).toHaveFocus();
    await userEvent.click(close);
    await expect(dialog).not.toBeVisible();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Open: Story = {
  name: 'Fenêtre ouverte',
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('link', { name: 'Ouvrir la fenêtre' });
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog'),
    );
    await userEvent.click(trigger);
    await expect(
      await canvas.findByRole('dialog', { name: 'Une fenêtre accessible' }),
    ).toBeVisible();
  },
};
