import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect, userEvent } from 'storybook/test';
import FormStory from './FormStory.astro';
import './form.css';

interface Args {
  errors?: boolean;
  disabled?: boolean;
}

const meta = {
  title: 'UI/Form',
  component: FormStory,
  args: { errors: false, disabled: false },
  argTypes: {
    errors: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Native HTML fields with labels, help text, errors, and named groups. The components add no JavaScript.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Default: Story = {
  name: 'Champs natifs',
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole('textbox', { name: /^Nom/ }),
      'Camille',
    );
    await expect(canvas.getByRole('textbox', { name: /^Nom/ })).toHaveValue(
      'Camille',
    );
    await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveValue(
      'Bonjour !',
    );
    await expect(canvas.getByRole('combobox', { name: 'Sujet' })).toHaveValue(
      'accessibility',
    );
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Recevoir une copie' }),
    );
    await expect(
      canvas.getByRole('checkbox', { name: 'Recevoir une copie' }),
    ).toBeChecked();
    await userEvent.click(canvas.getByRole('radio', { name: 'Par téléphone' }));
    await expect(
      canvas.getByRole('radio', { name: 'Par courriel' }),
    ).not.toBeChecked();
  },
};

export const Errors: Story = {
  name: 'Erreurs et récapitulatif',
  args: { errors: true },
  play: async ({ canvas }) => {
    const email = canvas.getByRole('textbox', { name: /^Courriel/ });
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription(
      'Exemple : camille@example.com. Erreur : Indiquez une adresse valide.',
    );
    // Real fragment navigation is covered in form.spec.ts; it exits the Vitest iframe.
    await expect(
      canvas.getByRole('link', {
        name: 'Courriel : indiquez une adresse valide.',
      }),
    ).toHaveAttribute('href', '#story-email');
  },
};

export const Disabled: Story = {
  name: 'Groupe désactivé',
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: /^Nom/ })).toBeDisabled();
    await expect(canvas.getByRole('combobox')).toBeDisabled();
    await expect(
      canvas.getByRole('radio', { name: 'Par courriel' }),
    ).toBeDisabled();
    await expect(canvas.getByRole('checkbox')).toBeDisabled();
  },
};
