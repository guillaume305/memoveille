import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect } from 'storybook/test';
import ValidationExample from './ValidationExample.astro';
import { setupValidationExample } from './validation-example';
import './form.css';

interface Args {
  id: string;
}

const meta = {
  title: 'UI/Form/Validation',
  component: ValidationExample,
  args: { id: 'story-validation' },
  beforeEach: async () => {
    await import('./form-field');
  },
  parameters: {
    docs: {
      description: {
        component:
          'Field, Label, Control, and Message: custom messages based on native validity. Validate the fields, then correct the input.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer, Args>;

export default meta;
type Story = StoryAnnotations<AstroRenderer, Args>;

export const Invalid: Story = {
  name: 'Messages personnalisés',
  play: async ({ canvas, userEvent }) => {
    const form = canvas.getByRole('form');
    if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form');
    // The Storybook renderer does not execute nested Astro scripts.
    setupValidationExample(form);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Vérifier les champs' }),
    );
    const email = canvas.getByRole('textbox', { name: /^Votre courriel/ });
    await expect(email).toHaveFocus();
    await expect(email).toHaveAccessibleDescription(
      'Exemple : camille@example.com. Erreur : Saisissez votre adresse courriel.',
    );
    await userEvent.type(email, 'camille@');
    await expect(email).toHaveAccessibleDescription(
      'Exemple : camille@example.com. Erreur : Indiquez une adresse complète, comme camille@example.com.',
    );
  },
};

export const Corrected: Story = {
  name: 'Correction et réinitialisation',
  args: { id: 'story-validation-corrected' },
  play: async ({ canvas, userEvent }) => {
    const form = canvas.getByRole('form');
    if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form');
    setupValidationExample(form);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Vérifier les champs' }),
    );
    const email = canvas.getByRole('textbox', { name: /^Votre courriel/ });
    await userEvent.type(email, 'camille@example.com');
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(email).toHaveAccessibleDescription(
      'Exemple : camille@example.com.',
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Réinitialiser' }),
    );
    await expect(email).toHaveValue('');
    await expect(email).not.toHaveAttribute('aria-invalid');
  },
};
