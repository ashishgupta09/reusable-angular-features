import { Directive, TemplateRef, inject, input } from '@angular/core';
import {
  AccordionId,
  AccordionPanelContext,
} from '../../utils/interfaces/accordion.interfaces';

@Directive({
  selector: 'ng-template[appAccordionPanel]',
})
export class AccordionPanelDirective<T = unknown> {
  readonly itemId = input.required<AccordionId>({ alias: 'appAccordionPanel' });
  readonly templateRef = inject<TemplateRef<AccordionPanelContext<T>>>(TemplateRef);
}
