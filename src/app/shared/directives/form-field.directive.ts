import { Directive, TemplateRef, inject, input } from '@angular/core';
import { FormFieldTemplateContext } from '../interfaces/form.interfaces';

@Directive({
  selector: 'ng-template[appFormField]',
})
export class FormFieldDirective<T extends Record<string, unknown> = Record<string, unknown>> {
  readonly fieldName = input.required<string>({ alias: 'appFormField' });
  readonly templateRef = inject<TemplateRef<FormFieldTemplateContext<T>>>(TemplateRef);
}
