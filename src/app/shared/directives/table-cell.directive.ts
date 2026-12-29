import { Directive, TemplateRef, inject, input } from '@angular/core';
import { TableCellContext } from '../interfaces/table.interfaces';

@Directive({
  selector: 'ng-template[appTableCell]',
})
export class TableCellDirective<T extends object = Record<string, unknown>> {
  readonly columnKey = input.required<string>({ alias: 'appTableCell' });
  readonly templateRef = inject<TemplateRef<TableCellContext<T>>>(TemplateRef);
}
