import type { HTMLAttributes } from 'astro/types';

export interface FieldProps {
  /** Unique on the page; also reserves `${id}-hint` and `${id}-error`. */
  id: string;
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
}

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'week'
  | 'time'
  | 'file';

export interface FieldError {
  /** ID of a focusable control, including the first radio of a group. */
  id: string;
  message: string;
}

/** Native constraint failures supported by Form.Message. */
export type ValidationMatch = Exclude<keyof ValidityState, 'valid'>;

/** Build-time only: keep caller descriptions and append the visible messages. */
export function fieldAccessibility({
  id,
  hint,
  error,
  describedBy,
  invalid,
}: Pick<FieldProps, 'id' | 'hint' | 'error'> & {
  describedBy?: HTMLAttributes<'input'>['aria-describedby'];
  invalid?: HTMLAttributes<'input'>['aria-invalid'];
}) {
  const ids = [
    describedBy,
    hint ? `${id}-hint` : '',
    error ? `${id}-error` : '',
  ]
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  return {
    'aria-describedby': ids.length ? [...new Set(ids)].join(' ') : undefined,
    'aria-invalid': error ? true : invalid,
  };
}
