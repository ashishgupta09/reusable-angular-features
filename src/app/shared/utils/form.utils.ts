import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import {
  FormConfig,
  FormFieldConfig,
  FormSectionConfig,
  FormValidationRules,
} from '../interfaces/form.interfaces';

type DefaultErrorFormatter = (
  errorValue: unknown,
  field: Pick<FormFieldConfig, 'label'>,
) => string;

const DEFAULT_ERROR_FORMATTERS: Record<string, DefaultErrorFormatter> = {
  required: (_err, field) => `${field.label} is required.`,
  requiredTrue: (_err, field) => `${field.label} is required.`,
  whitespace: (_err, field) => `${field.label} cannot contain only whitespace.`,
  email: () => 'Please enter a valid email address.',
  phoneNumber: () => 'Please enter a valid phone number.',
  pattern: (_err, field) => `${field.label} format is invalid.`,
  minlength: (err, field) => {
    const req = (err as { requiredLength?: number })?.requiredLength;
    return `${field.label} must be at least ${req} characters.`;
  },
  maxlength: (err, field) => {
    const req = (err as { requiredLength?: number })?.requiredLength;
    return `${field.label} must be at most ${req} characters.`;
  },
  min: (err, field) => {
    const minVal = (err as { min?: number })?.min;
    return `${field.label} must be at least ${minVal}.`;
  },
  max: (err, field) => {
    const maxVal = (err as { max?: number })?.max;
    return `${field.label} must be at most ${maxVal}.`;
  },
  minArrayLength: (err, field) => {
    const minVal = (err as { min?: number })?.min ?? 1;
    return `Select at least ${minVal} option(s) for ${field.label}.`;
  },
  passwordStrength: (err, field) => {
    const missing = (err as { missing?: string[] })?.missing;
    if (missing && missing.length > 0) {
      return `${field.label} must include ${missing.join(', ')}.`;
    }
    return `${field.label} does not meet complexity requirements.`;
  },
  server: (err, field) => (typeof err === 'string' ? err : `${field.label} is invalid.`),
};

/**
 * Extracts all field configurations from either `config.sections` or `config.fields`.
 */
export function flattenFormFields<T extends Record<string, unknown> = Record<string, unknown>>(
  config: FormConfig<T>,
): FormFieldConfig<T>[] {
  if (config.sections && config.sections.length > 0) {
    return config.sections.flatMap((section) => section.fields);
  }
  return [...(config.fields ?? [])];
}

/**
 * Normalizes a FormConfig into a list of sections so templates render uniformly.
 */
export function normalizeFormSections<T extends Record<string, unknown> = Record<string, unknown>>(
  config: FormConfig<T>,
): FormSectionConfig<T>[] {
  if (config.sections && config.sections.length > 0) {
    return [...config.sections];
  }
  if (config.fields && config.fields.length > 0) {
    return [{ id: 'default', title: '', fields: config.fields }];
  }
  return [];
}

/**
 * Converts declarative validation rules into Angular `ValidatorFn` instances.
 */
export function buildValidators<T extends Record<string, unknown> = Record<string, unknown>>(
  rules?: FormValidationRules<T>,
): ValidatorFn[] {
  if (!rules) {
    return [];
  }

  const validators: ValidatorFn[] = [];

  if (rules.required) {
    validators.push(Validators.required);
  }
  if (rules.requiredTrue) {
    validators.push(Validators.requiredTrue);
  }
  if (rules.email) {
    validators.push(Validators.email);
  }
  if (rules.minLength !== undefined) {
    validators.push(Validators.minLength(rules.minLength));
  }
  if (rules.maxLength !== undefined) {
    validators.push(Validators.maxLength(rules.maxLength));
  }
  if (rules.min !== undefined) {
    validators.push(Validators.min(rules.min));
  }
  if (rules.max !== undefined) {
    validators.push(Validators.max(rules.max));
  }
  if (rules.pattern !== undefined) {
    validators.push(Validators.pattern(rules.pattern));
  }
  if (rules.customValidators?.length) {
    validators.push(...rules.customValidators);
  }

  return validators;
}

/**
 * Resolves the default initial value for a field type when none is explicitly supplied.
 */
export function resolveDefaultFieldValue<T extends Record<string, unknown> = Record<string, unknown>>(
  field: FormFieldConfig<T>,
  initialValues?: Partial<T>,
): unknown {
  if (initialValues && Object.prototype.hasOwnProperty.call(initialValues, field.name)) {
    return initialValues[field.name as keyof T];
  }
  if (field.defaultValue !== undefined) {
    return field.defaultValue;
  }

  switch (field.type) {
    case 'checkbox':
    case 'switch':
      return false;
    case 'multiselect':
      return [];
    case 'file':
      return null;
    default:
      return '';
  }
}

/**
 * Builds a typed Angular Reactive `FormGroup` from a declarative `FormConfig`.
 */
export function buildFormGroupFromConfig<T extends Record<string, unknown> = Record<string, unknown>>(
  config: FormConfig<T>,
  initialValues?: Partial<T>,
): FormGroup<Record<string, FormControl<unknown>>> {
  const controls: Record<string, FormControl<unknown>> = {};

  for (const field of flattenFormFields(config)) {
    const initialValue = resolveDefaultFieldValue(field, initialValues);
    const syncValidators = buildValidators(field.validators);
    const asyncValidators = field.validators?.asyncValidators
      ? [...field.validators.asyncValidators]
      : [];

    controls[field.name] = new FormControl<unknown>(
      { value: initialValue, disabled: Boolean(field.disabled) },
      {
        validators: syncValidators,
        asyncValidators,
      },
    );
  }

  return new FormGroup(controls, {
    validators: config.validators ? [...config.validators] : undefined,
    asyncValidators: config.asyncValidators ? [...config.asyncValidators] : undefined,
  });
}

/**
 * Resolves the first human-readable validation error message for a FormControl.
 */
export function resolveControlErrorMessage<
  T extends Record<string, unknown> = Record<string, unknown>,
>(
  control: AbstractControl | null,
  field: FormFieldConfig<T>,
  globalMessages?: Record<string, string>,
): string | null {
  if (!control || !control.errors) {
    return null;
  }

  const errors = control.errors;
  const errorKeys = Object.keys(errors);
  if (errorKeys.length === 0) {
    return null;
  }

  const firstKey = 'server' in errors ? 'server' : errorKeys[0];
  const errorValue = errors[firstKey];

  const customResolver = field.validators?.messages?.[firstKey];
  if (typeof customResolver === 'function') {
    return customResolver(errorValue, field);
  }
  if (typeof customResolver === 'string') {
    return customResolver;
  }
  if (globalMessages?.[firstKey]) {
    return globalMessages[firstKey];
  }

  const formatter = DEFAULT_ERROR_FORMATTERS[firstKey];
  if (formatter) {
    return formatter(errorValue, field);
  }

  return typeof errorValue === 'string' ? errorValue : `${field.label} is invalid.`;
}
