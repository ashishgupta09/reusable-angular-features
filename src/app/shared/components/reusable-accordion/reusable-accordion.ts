import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  contentChildren,
  effect,
  input,
  output,
  untracked,
  viewChildren,
} from '@angular/core';
import { AccordionPanelDirective } from '../../directives/accordion-panel.directive';
import {
  AccordionController,
  AccordionIconPosition,
  AccordionId,
  AccordionItem,
  AccordionPanelContext,
  AccordionSize,
  AccordionToggleEvent,
  AccordionVariant,
} from '../../interfaces/accordion.interfaces';
import { createAccordion, createAccordionItemIds } from '../../utils/accordion.utils';
import { ReusableButton } from '../reusable-button/reusable-button';

let nextInstanceId = 1;

@Component({
  imports: [NgTemplateOutlet, ReusableButton],
  selector: 'app-reusable-accordion',
  styleUrl: './reusable-accordion.scss',
  templateUrl: './reusable-accordion.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReusableAccordion<T = unknown> {
  readonly instanceId = `app-accordion-${nextInstanceId++}`;

  /** Accordion items to render; each item requires a unique `id` and `title`. */
  readonly items = input<readonly AccordionItem<T>[]>([]);

  /** Optional explicit accordion instance ID. */
  readonly id = input<string | undefined>(undefined);

  /** Optional external controller created with `createAccordion()`. */
  readonly controller = input<AccordionController | undefined>(undefined);

  /** Allows more than one panel to remain open simultaneously. */
  readonly allowMultiple = input<boolean>(false);

  /** Allows collapsing the last open panel. */
  readonly collapsible = input<boolean>(true);

  /** Controlled list of expanded item IDs when not using an external controller. */
  readonly expandedIds = input<readonly AccordionId[] | undefined>(undefined);

  readonly variant = input<AccordionVariant>('default');
  readonly size = input<AccordionSize>('md');
  readonly iconPosition = input<AccordionIconPosition>('end');
  readonly showControls = input<boolean>(false);
  readonly ariaLabel = input<string>('Accordion');

  readonly itemToggled = output<AccordionToggleEvent<T>>();
  readonly expandedIdsChange = output<AccordionId[]>();

  readonly projectedPanelTemplates = contentChildren(AccordionPanelDirective);
  readonly headerButtons = viewChildren<ElementRef<HTMLButtonElement>>('accordionTrigger');

  private readonly internalController = createAccordion({
    id: this.instanceId,
  });

  private initializedFromItems = false;

  readonly activeController = computed<AccordionController>(
    () => this.controller() ?? this.internalController,
  );

  readonly resolvedId = computed<string>(
    () => this.id() ?? this.controller()?.id ?? this.instanceId,
  );

  readonly resolvedExpandedIds = computed<readonly AccordionId[]>(() =>
    this.activeController().expandedIds(),
  );

  readonly projectedTemplateMap = computed<Map<AccordionId, TemplateRef<AccordionPanelContext<T>>>>(
    () => {
      const map = new Map<AccordionId, TemplateRef<AccordionPanelContext<T>>>();
      for (const directive of this.projectedPanelTemplates()) {
        map.set(
          directive.itemId(),
          directive.templateRef as unknown as TemplateRef<AccordionPanelContext<T>>,
        );
      }
      return map;
    },
  );

  readonly hasEnabledItems = computed<boolean>(() => this.items().some((item) => !item.disabled));

  readonly allEnabledExpanded = computed<boolean>(() => {
    const enabled = this.items().filter((item) => !item.disabled);
    return enabled.length > 0 && enabled.every((item) => this.isExpanded(item.id));
  });

  constructor() {
    effect(() => {
      if (this.controller()) {
        return;
      }

      const allowMultiple = this.allowMultiple();
      const collapsible = this.collapsible();
      const controlledIds = this.expandedIds();

      untracked(() => {
        this.internalController.allowMultiple.set(allowMultiple);
        this.internalController.collapsible.set(collapsible);

        if (controlledIds !== undefined) {
          this.internalController.setExpanded(controlledIds);
        } else if (!allowMultiple && this.internalController.expandedIds().length > 1) {
          this.internalController.setExpanded(this.internalController.expandedIds().slice(0, 1));
        }
      });
    });

    effect(() => {
      if (this.controller() || this.expandedIds() !== undefined) {
        return;
      }

      const currentItems = this.items();
      untracked(() => {
        if (this.initializedFromItems || currentItems.length === 0) {
          return;
        }
        const preExpanded = currentItems
          .filter((item) => item.expanded && !item.disabled)
          .map((item) => item.id);
        if (preExpanded.length > 0) {
          this.internalController.setExpanded(preExpanded);
        } else if (!this.collapsible()) {
          const firstEnabled = currentItems.find((item) => !item.disabled);
          if (firstEnabled) {
            this.internalController.setExpanded([firstEnabled.id]);
          }
        }
        this.initializedFromItems = true;
      });
    });
  }

  isExpanded(itemId: AccordionId): boolean {
    return this.activeController().isExpanded(itemId);
  }

  getHeaderId(itemId: AccordionId): string {
    return createAccordionItemIds(this.resolvedId(), itemId).headerId;
  }

  getPanelId(itemId: AccordionId): string {
    return createAccordionItemIds(this.resolvedId(), itemId).panelId;
  }

  resolvePanelTemplate(itemId: AccordionId): TemplateRef<AccordionPanelContext<T>> | null {
    const map = this.projectedTemplateMap();
    return map.get(itemId) ?? map.get('*') ?? null;
  }

  onToggle(item: AccordionItem<T>): void {
    if (item.disabled) {
      return;
    }

    const ctrl = this.activeController();
    const expanded = ctrl.toggle(item.id, item.disabled);
    const nextIds = [...ctrl.expandedIds()];

    this.expandedIdsChange.emit(nextIds);
    this.itemToggled.emit({
      accordionId: this.resolvedId(),
      itemId: item.id,
      expanded,
      expandedIds: nextIds,
      item,
    });
  }

  onExpandAll(): void {
    const ctrl = this.activeController();
    ctrl.expandAll(this.items());
    this.expandedIdsChange.emit([...ctrl.expandedIds()]);
  }

  onCollapseAll(): void {
    const ctrl = this.activeController();
    ctrl.collapseAll();
    this.expandedIdsChange.emit([...ctrl.expandedIds()]);
  }

  onHeaderKeydown(event: KeyboardEvent, currentIndex: number): void {
    const buttons = this.headerButtons();
    if (buttons.length === 0) {
      return;
    }

    const enabledIndices = this.items()
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);

    if (enabledIndices.length === 0) {
      return;
    }

    let targetIndex: number | null = null;
    const pos = enabledIndices.indexOf(currentIndex);

    switch (event.key) {
      case 'ArrowDown':
        targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
        break;
      case 'ArrowUp':
        targetIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
        break;
      case 'Home':
        targetIndex = enabledIndices[0];
        break;
      case 'End':
        targetIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    event.preventDefault();
    buttons[targetIndex]?.nativeElement.focus();
  }
}
