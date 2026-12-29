import { Signal, WritableSignal } from '@angular/core';

export type AccordionId = string | number;

export type AccordionVariant = 'default' | 'bordered' | 'separated' | 'flush';

export type AccordionSize = 'sm' | 'md' | 'lg';

export type AccordionIconPosition = 'start' | 'end';

export interface AccordionItem<T = unknown> {
  id: AccordionId;
  title: string;
  subtitle?: string;
  content?: string;
  badge?: string;
  icon?: string;
  disabled?: boolean;
  expanded?: boolean;
  data?: T;
}

export interface AccordionOptions {
  id?: string;
  allowMultiple?: boolean;
  collapsible?: boolean;
  initialExpandedIds?: readonly AccordionId[];
}

export interface AccordionToggleEvent<T = unknown> {
  accordionId: string;
  itemId: AccordionId;
  expanded: boolean;
  expandedIds: AccordionId[];
  item?: AccordionItem<T>;
}

export interface AccordionPanelContext<T = unknown> {
  $implicit: AccordionItem<T>;
  item: AccordionItem<T>;
  expanded: boolean;
  index: number;
}

export interface AccordionItemDomIds {
  headerId: string;
  panelId: string;
}

export interface AccordionController {
  readonly id: string;
  readonly allowMultiple: WritableSignal<boolean>;
  readonly collapsible: WritableSignal<boolean>;
  readonly expandedIds: Signal<readonly AccordionId[]>;
  readonly activeId: Signal<AccordionId | null>;
  readonly expandedCount: Signal<number>;
  isExpanded: (itemId: AccordionId) => boolean;
  toggle: (itemId: AccordionId, disabled?: boolean) => boolean;
  expand: (itemId: AccordionId, disabled?: boolean) => boolean;
  collapse: (itemId: AccordionId, disabled?: boolean) => boolean;
  expandAll: (items: readonly Pick<AccordionItem, 'id' | 'disabled'>[]) => void;
  collapseAll: () => void;
  setExpanded: (ids: readonly AccordionId[]) => void;
  getItemIds: (itemId: AccordionId) => AccordionItemDomIds;
}
