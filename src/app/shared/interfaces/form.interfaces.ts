import { AbstractControl, AsyncValidatorFn, FormGroup, ValidatorFn } from '@angular/forms';

export type FormFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'radio'
  | 'checkbox'
  | 'switch'
  | 'date'
  | 'file'
  | 'custom';

export type FormLayout = 'vertical' | 'horizontal' | 'grid';

export type FormVariant = 'default' | 'card' | 'compact';

export type FormColumns = 1 | 2 | 3;

export type FormColSpan = 1 | 2 | 3 | 'full';

export type FormFieldKey<T extends Record<string, unknown>> = (keyof T & string) | (string & {});

export interface FormOption<V = string | number | boolean> {
  label: string;
  value: V;
  disabled?: boolean;
  description?: string;
}

export type FormErrorMessageResolver<T extends Record<string, unknown> = Record<string, unknown>> =
  | string
  | ((error: unknown, field: FormFieldConfig<T>) => string);

export interface FormValidationRules<T extends Record<string, unknown> = Record<string, unknown>> {
  required?: boolean;
  requiredTrue?: boolean;
  email?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string | RegExp;
  customValidators?: readonly ValidatorFn[];
  asyncValidators?: readonly AsyncValidatorFn[];
  messages?: Record<string, FormErrorMessageResolver<T>>;
}

export type FormFieldCondition<T extends Record<string, unknown> = Record<string, unknown>> = (
  formValue: Partial<T> & Record<string, unknown>,
  form: FormGroup,
) => boolean;

export interface FormFieldConfig<
  T extends Record<string, unknown> = Record<string, unknown>,
  V = unknown,
> {
  /** Unique control key inside the FormGroup. */
  name: FormFieldKey<T>;
  /** Visible field label. */
  label: string;
  /** Input control type. */
  type: FormFieldType;
  /** Initial value when building a FormGroup from config. */
  defaultValue?: V;
  placeholder?: string;
  hint?: string;
  prefix?: string;
  suffix?: string;
  rows?: number;
  step?: number | string;
  accept?: string;
  multiple?: boolean;
  autocomplete?: string;
  options?: readonly FormOption[];
  colSpan?: FormColSpan;
  readonly?: boolean;
  disabled?: boolean;
  validators?: FormValidationRules<T>;
  visibleWhen?: FormFieldCondition<T>;
  disabledWhen?: FormFieldCondition<T>;
  ariaLabel?: string;
}

export interface FormSectionConfig<T extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  title: string;
  description?: string;
  fields: readonly FormFieldConfig<T>[];
}

export interface FormConfig<T extends Record<string, unknown> = Record<string, unknown>> {
  id?: string;
  title?: string;
  subtitle?: string;
  layout?: FormLayout;
  columns?: FormColumns;
  variant?: FormVariant;
  fields?: readonly FormFieldConfig<T>[];
  sections?: readonly FormSectionConfig<T>[];
  validators?: readonly ValidatorFn[];
  asyncValidators?: readonly AsyncValidatorFn[];
  validationMessages?: Record<string, string>;
  submitLabel?: string;
  resetLabel?: string;
  cancelLabel?: string;
  showReset?: boolean;
  showCancel?: boolean;
  disableSubmitWhenInvalid?: boolean;
  resetOnSubmit?: boolean;
}

export interface FormSubmitEvent<T extends Record<string, unknown> = Record<string, unknown>> {
  value: T;
  rawValue: T;
  form: FormGroup;
  dirty: boolean;
}

export interface FormFieldTemplateContext<
  T extends Record<string, unknown> = Record<string, unknown>,
> {
  $implicit: AbstractControl;
  control: AbstractControl;
  field: FormFieldConfig<T>;
  form: FormGroup;
  invalid: boolean;
  errorMessage: string | null;
}
