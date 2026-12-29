import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChildren,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormFieldDirective } from '../../directives/form-field.directive';
import {
  FormConfig,
  FormFieldConfig,
  FormFieldTemplateContext,
  FormSectionConfig,
  FormSubmitEvent,
} from '../../interfaces/form.interfaces';
import {
  buildFormGroupFromConfig,
  flattenFormFields,
  normalizeFormSections,
  resolveControlErrorMessage,
  resolveDefaultFieldValue,
} from '../../utils/form.utils';
import { ReusableButton } from '../reusable-button/reusable-button';

let nextFormInstanceId = 1;

@Component({
  imports: [NgTemplateOutlet, ReactiveFormsModule, ReusableButton],
  selector: 'app-reusable-form',
  styleUrl: './reusable-form.scss',
  templateUrl: './reusable-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReusableForm<T extends Record<string, unknown> = Record<string, unknown>> {
  readonly instanceId = `app-form-${nextFormInstanceId++}`;

  /** Declarative form schema defining fields, sections, layout, and validation rules. */
  readonly config = input.required<FormConfig<T>>();

  /** Optional externally managed FormGroup. When omitted, one is built from `config`. */
  readonly formGroup = input<FormGroup | undefined>(undefined);

  /** Optional initial or edited values patched onto the form controls. */
  readonly initialValues = input<Partial<T> | undefined>(undefined);

  readonly loading = input<boolean>(false);
  readonly submitting = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly serverErrors = input<Record<string, string | null | undefined> | null>(null);
  readonly showValidationSummary = input<boolean>(true);
  readonly ariaLabel = input<string>('Form');

  readonly submitted = output<FormSubmitEvent<T>>();
  readonly cancelled = output<void>();
  readonly resetForm = output<void>();
  readonly valueChanged = output<T>();
  readonly statusChanged = output<string>();

  readonly projectedFieldTemplates = contentChildren(FormFieldDirective);

  private readonly formRevision = signal<number>(0);
  readonly submitAttempted = signal<boolean>(false);
  readonly passwordVisibility = signal<Record<string, boolean>>({});
  readonly visibleFieldMap = signal<Record<string, boolean>>({});

  readonly activeForm = computed<FormGroup>(() => {
    const external = this.formGroup();
    if (external) {
      return external;
    }
    const cfg = this.config();
    const initial = untracked(() => this.initialValues());
    return buildFormGroupFromConfig<T>(cfg, initial);
  });

  readonly resolvedId = computed<string>(() => this.config().id ?? this.instanceId);
  readonly sections = computed<FormSectionConfig<T>[]>(() => normalizeFormSections(this.config()));
  readonly allFields = computed<FormFieldConfig<T>[]>(() => flattenFormFields(this.config()));

  readonly isDirty = computed<boolean>(() => {
    this.formRevision();
    return this.activeForm().dirty;
  });

  readonly customTemplateMap = computed<Map<string, TemplateRef<FormFieldTemplateContext<T>>>>(
    () => {
      const map = new Map<string, TemplateRef<FormFieldTemplateContext<T>>>();
      for (const directive of this.projectedFieldTemplates()) {
        map.set(
          directive.fieldName(),
          directive.templateRef as unknown as TemplateRef<FormFieldTemplateContext<T>>,
        );
      }
      return map;
    },
  );

  readonly groupErrorMessages = computed<string[]>(() => {
    this.formRevision();
    const form = this.activeForm();
    if (!form.errors || (!form.touched && !form.dirty && !this.submitAttempted())) {
      return [];
    }

    const messages = this.config().validationMessages ?? {};
    return Object.entries(form.errors).map(([key, value]) => {
      if (messages[key]) {
        return messages[key];
      }
      return typeof value === 'string' ? value : `Validation error: ${key}`;
    });
  });

  readonly summaryErrors = computed<{ fieldName: string; label: string; message: string }[]>(
    () => {
      this.formRevision();
      if (!this.submitAttempted() || !this.showValidationSummary()) {
        return [];
      }

      const form = this.activeForm();
      const visibility = this.visibleFieldMap();
      const items: { fieldName: string; label: string; message: string }[] = [];

      for (const field of this.allFields()) {
        if (visibility[field.name] === false) {
          continue;
        }
        const control = form.get(field.name);
        if (control && control.invalid) {
          const message = resolveControlErrorMessage(
            control,
            field,
            this.config().validationMessages,
          );
          if (message) {
            items.push({ fieldName: field.name, label: field.label, message });
          }
        }
      }

      for (const groupMessage of this.groupErrorMessages()) {
        items.push({ fieldName: 'form', label: 'Form', message: groupMessage });
      }

      return items;
    },
  );

  readonly isSubmitDisabled = computed<boolean>(() => {
    this.formRevision();
    if (this.loading() || this.submitting() || this.readonly()) {
      return true;
    }
    const form = this.activeForm();
    if (form.pending) {
      return true;
    }
    if (this.config().disableSubmitWhenInvalid) {
      return form.invalid;
    }
    return false;
  });

  constructor() {
    effect((onCleanup) => {
      const form = this.activeForm();

      const eventsSub = form.events.subscribe(() => {
        this.formRevision.update((n) => n + 1);
      });
      const valueSub = form.valueChanges.subscribe((value) => {
        this.syncFieldConditions(form);
        this.valueChanged.emit(value as T);
      });
      const statusSub = form.statusChanges.subscribe((status) => {
        this.statusChanged.emit(status);
      });

      untracked(() => {
        this.submitAttempted.set(false);
        this.syncFieldConditions(form);
        this.formRevision.update((n) => n + 1);
      });

      onCleanup(() => {
        eventsSub.unsubscribe();
        valueSub.unsubscribe();
        statusSub.unsubscribe();
      });
    });

    effect(() => {
      const values = this.initialValues();
      const form = this.activeForm();
      if (!values) {
        return;
      }

      untracked(() => {
        form.patchValue(values as Record<string, unknown>, { emitEvent: false });
        form.markAsPristine();
        this.syncFieldConditions(form);
        this.formRevision.update((n) => n + 1);
      });
    });

    effect(() => {
      this.readonly();
      this.loading();
      const form = this.activeForm();
      untracked(() => {
        this.syncFieldConditions(form);
        this.formRevision.update((n) => n + 1);
      });
    });

    effect(() => {
      const errors = this.serverErrors();
      const form = this.activeForm();

      untracked(() => {
        for (const field of this.allFields()) {
          const control = form.get(field.name);
          if (!control) {
            continue;
          }
          const serverMsg = errors?.[field.name];
          const currentErrors = { ...(control.errors ?? {}) };

          if (serverMsg) {
            currentErrors['server'] = serverMsg;
            control.setErrors(currentErrors);
            control.markAsTouched();
          } else if ('server' in currentErrors) {
            delete currentErrors['server'];
            control.setErrors(Object.keys(currentErrors).length > 0 ? currentErrors : null);
          }
        }
        this.formRevision.update((n) => n + 1);
      });
    });
  }

  getControl(fieldName: string): AbstractControl | null {
    return this.activeForm().get(fieldName);
  }

  getFieldId(fieldName: string): string {
    return `${this.resolvedId()}-${fieldName}`;
  }

  isFieldVisible(field: FormFieldConfig<T>): boolean {
    return this.visibleFieldMap()[field.name] !== false;
  }

  isFieldRequired(field: FormFieldConfig<T>): boolean {
    return Boolean(field.validators?.required || field.validators?.requiredTrue);
  }

  isFieldInvalid(field: FormFieldConfig<T>): boolean {
    this.formRevision();
    const control = this.getControl(field.name);
    if (!control) {
      return false;
    }
    return control.invalid && (control.touched || control.dirty || this.submitAttempted());
  }

  isFieldPending(field: FormFieldConfig<T>): boolean {
    this.formRevision();
    return Boolean(this.getControl(field.name)?.pending);
  }

  getFieldError(field: FormFieldConfig<T>): string | null {
    this.formRevision();
    if (!this.isFieldInvalid(field)) {
      return null;
    }
    return resolveControlErrorMessage(
      this.getControl(field.name),
      field,
      this.config().validationMessages,
    );
  }

  getCustomTemplate(fieldName: string): TemplateRef<FormFieldTemplateContext<T>> | null {
    return this.customTemplateMap().get(fieldName) ?? null;
  }

  buildTemplateContext(field: FormFieldConfig<T>): FormFieldTemplateContext<T> | null {
    const form = this.activeForm();
    const control = form.get(field.name);
    if (!control) {
      return null;
    }
    return {
      $implicit: control,
      control,
      field,
      form,
      invalid: this.isFieldInvalid(field),
      errorMessage: this.getFieldError(field),
    };
  }

  resolveInputType(field: FormFieldConfig<T>): string {
    if (field.type === 'password' && this.passwordVisibility()[field.name]) {
      return 'text';
    }
    return field.type;
  }

  togglePasswordVisibility(fieldName: string): void {
    this.passwordVisibility.update((current) => ({
      ...current,
      [fieldName]: !current[fieldName],
    }));
  }

  isMultiSelectOptionSelected(fieldName: string, optionValue: unknown): boolean {
    const value = this.getControl(fieldName)?.value;
    return Array.isArray(value) && value.includes(optionValue);
  }

  onMultiSelectToggle(field: FormFieldConfig<T>, optionValue: unknown): void {
    const control = this.getControl(field.name);
    if (!control || control.disabled || field.readonly || this.readonly()) {
      return;
    }
    const current = Array.isArray(control.value) ? [...control.value] : [];
    const index = current.indexOf(optionValue);
    if (index >= 0) {
      current.splice(index, 1);
    } else {
      current.push(optionValue);
    }
    this.commitControlValue(control, current);
  }

  onFileSelected(field: FormFieldConfig<T>, event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const control = this.getControl(field.name);
    if (!control || control.disabled) {
      return;
    }

    const files = inputEl.files ? Array.from(inputEl.files) : [];
    this.commitControlValue(control, field.multiple ? files : (files[0] ?? null));
  }

  clearFiles(field: FormFieldConfig<T>, inputEl: HTMLInputElement): void {
    const control = this.getControl(field.name);
    inputEl.value = '';
    if (!control) {
      return;
    }
    this.commitControlValue(control, field.multiple ? [] : null);
  }

  getSelectedFileNames(field: FormFieldConfig<T>): string[] {
    const val = this.getControl(field.name)?.value;
    if (!val) {
      return [];
    }
    if (Array.isArray(val)) {
      return val.map((file: File) => file.name);
    }
    if (val instanceof File) {
      return [val.name];
    }
    return [];
  }

  getGridSpanClass(field: FormFieldConfig<T>): string {
    const span = field.colSpan;
    if (span === 'full') {
      return 'col-span-full';
    }
    if (span === 2 || span === 3) {
      return `col-span-${span}`;
    }
    return '';
  }

  onSubmit(): void {
    const form = this.activeForm();
    this.submitAttempted.set(true);
    form.markAllAsTouched();
    form.updateValueAndValidity();
    this.formRevision.update((n) => n + 1);

    if (form.invalid || form.pending || this.isSubmitDisabled()) {
      return;
    }

    const value = form.value as T;
    const rawValue = form.getRawValue() as T;
    const dirty = form.dirty;

    this.submitted.emit({
      value,
      rawValue,
      form,
      dirty,
    });

    if (this.config().resetOnSubmit) {
      this.onReset();
    }
  }

  onReset(): void {
    const form = this.activeForm();
    const initial = this.initialValues();
    const defaults: Record<string, unknown> = {};

    for (const field of this.allFields()) {
      defaults[field.name] = resolveDefaultFieldValue(field, initial);
    }

    form.reset(defaults);
    this.submitAttempted.set(false);
    this.syncFieldConditions(form);
    this.formRevision.update((n) => n + 1);
    this.resetForm.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  private commitControlValue(control: AbstractControl, value: unknown): void {
    control.setValue(value);
    control.markAsTouched();
    control.markAsDirty();
    control.updateValueAndValidity();
  }

  private syncFieldConditions(form: FormGroup): void {
    const rawValue = form.getRawValue() as Partial<T> & Record<string, unknown>;
    const nextVisibility: Record<string, boolean> = {};
    const formLocked = this.readonly() || this.loading();

    for (const field of this.allFields()) {
      const visible = field.visibleWhen ? field.visibleWhen(rawValue, form) : true;
      nextVisibility[field.name] = visible;

      const control = form.get(field.name);
      if (!control) {
        continue;
      }

      const conditionDisabled = field.disabledWhen ? field.disabledWhen(rawValue, form) : false;
      const shouldDisable = !visible || Boolean(field.disabled) || formLocked || conditionDisabled;

      if (shouldDisable && !control.disabled) {
        control.disable({ emitEvent: false });
      } else if (!shouldDisable && control.disabled) {
        control.enable({ emitEvent: false });
      }
    }

    const prev = this.visibleFieldMap();
    const keys = Object.keys(nextVisibility);
    const changed =
      keys.length !== Object.keys(prev).length ||
      keys.some((key) => prev[key] !== nextVisibility[key]);

    if (changed) {
      this.visibleFieldMap.set(nextVisibility);
    }
  }
}
