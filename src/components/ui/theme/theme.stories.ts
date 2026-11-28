import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect } from 'storybook/test';
import ThemeSelect from './ThemeSelect.astro';

const meta = {
  title: 'UI/ThemeSelect',
  component: ThemeSelect,
  args: { id: 'story-theme' },
  beforeEach: async () => {
    const previousTheme = document.documentElement.getAttribute('data-theme');
    const previousPreference = localStorage.getItem('ui-theme');
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('ui-theme');
    await import('./theme');
    return () => {
      if (previousTheme === null)
        document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', previousTheme);
      if (previousPreference === null) localStorage.removeItem('ui-theme');
      else localStorage.setItem('ui-theme', previousPreference);
    };
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native selector for system, light, and dark themes. Each example restores the previous theme and stored preference when it closes. ThemeInit, which runs before the page renders, remains covered by the Playwright persistence tests.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer>;

export default meta;
type Story = StoryAnnotations<AstroRenderer>;

export const System: Story = {
  name: 'Retour au système',
  play: async ({ canvas, canvasElement, userEvent }) => {
    const select = await canvas.findByRole('combobox', { name: 'Thème' });
    await userEvent.selectOptions(select, 'dark');
    await expect(canvasElement.ownerDocument.documentElement).toHaveAttribute(
      'data-theme',
      'dark',
    );
    await userEvent.selectOptions(select, 'system');
    await expect(
      canvasElement.ownerDocument.documentElement,
    ).not.toHaveAttribute('data-theme');
    await expect(select).toHaveValue('system');
  },
};
export const Light: Story = {
  name: 'Clair',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(
      await canvas.findByRole('combobox', { name: 'Thème' }),
      'light',
    );
    await expect(canvasElement.ownerDocument.documentElement).toHaveAttribute(
      'data-theme',
      'light',
    );
  },
};
export const Dark: Story = {
  name: 'Sombre',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(
      await canvas.findByRole('combobox', { name: 'Thème' }),
      'dark',
    );
    await expect(canvasElement.ownerDocument.documentElement).toHaveAttribute(
      'data-theme',
      'dark',
    );
  },
};
