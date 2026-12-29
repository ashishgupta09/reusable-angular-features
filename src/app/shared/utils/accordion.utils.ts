import { computed, signal } from '@angular/core';
import {
  AccordionController,
  AccordionId,
  AccordionItem,
  AccordionItemDomIds,
  AccordionOptions,
} from '../interfaces/accordion.interfaces';

let nextAccordionId = 1;

function deduplicateIds(ids: readonly AccordionId[]): AccordionId[] {
  const seen = new Set<AccordionId>();
  const result: AccordionId[] = [];
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

function normalizeDomToken(value: AccordionId): string {
  return String(value)
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-');
}

/** Generates deterministic header and panel DOM IDs for an accordion item. */
export function createAccordionItemIds(
  accordionId: string,
  itemId: AccordionId,
): AccordionItemDomIds {
  const token = normalizeDomToken(itemId);
  return {
    headerId: `${accordionId}-header-${token}`,
    panelId: `${accordionId}-panel-${token}`,
  };
}

/** Pure state transition helper that returns the next list of expanded item IDs. */
export function toggleAccordionId(
  expandedIds: readonly AccordionId[],
  itemId: AccordionId,
  options: { allowMultiple?: boolean; collapsible?: boolean } = {},
): AccordionId[] {
  const allowMultiple = options.allowMultiple ?? false;
  const collapsible = options.collapsible ?? true;
  const currentlyExpanded = expandedIds.includes(itemId);

  if (currentlyExpanded) {
    if (!collapsible && (!allowMultiple || expandedIds.length <= 1)) {
      return [...expandedIds];
    }
    return expandedIds.filter((id) => id !== itemId);
  }

  return allowMultiple ? [...expandedIds, itemId] : [itemId];
}

/**
 * Reusable signal-based accordion controller function.
 * Manages single or multi-panel expansion state, item toggling, and ARIA IDs.
 */
export function createAccordion(options: AccordionOptions = {}): AccordionController {
  const id = options.id ?? `accordion-${nextAccordionId++}`;
  const allowMultiple = signal<boolean>(options.allowMultiple ?? false);
  const collapsible = signal<boolean>(options.collapsible ?? true);

  const initial = deduplicateIds(options.initialExpandedIds ?? []);
  const _expandedIds = signal<AccordionId[]>(allowMultiple() ? initial : initial.slice(0, 1));

  const expandedIds = _expandedIds.asReadonly();
  const activeId = computed<AccordionId | null>(() => _expandedIds()[0] ?? null);
  const expandedCount = computed<number>(() => _expandedIds().length);

  const isExpanded = (itemId: AccordionId): boolean => _expandedIds().includes(itemId);

  const toggle = (itemId: AccordionId, disabled = false): boolean => {
    if (disabled) {
      return isExpanded(itemId);
    }

    const next = toggleAccordionId(_expandedIds(), itemId, {
      allowMultiple: allowMultiple(),
      collapsible: collapsible(),
    });
    _expandedIds.set(next);
    return next.includes(itemId);
  };

  const expand = (itemId: AccordionId, disabled = false): boolean => {
    if (disabled) {
      return false;
    }

    const current = _expandedIds();
    if (current.includes(itemId)) {
      return true;
    }

    _expandedIds.set(allowMultiple() ? [...current, itemId] : [itemId]);
    return true;
  };

  const collapse = (itemId: AccordionId, disabled = false): boolean => {
    if (disabled) {
      return isExpanded(itemId);
    }

    const current = _expandedIds();
    if (!current.includes(itemId)) {
      return false;
    }

    if (!collapsible() && current.length <= 1) {
      return true;
    }

    _expandedIds.set(current.filter((item) => item !== itemId));
    return false;
  };

  const expandAll = (items: readonly Pick<AccordionItem, 'id' | 'disabled'>[]): void => {
    const enabledIds = deduplicateIds(
      items.filter((item) => !item.disabled).map((item) => item.id),
    );
    if (enabledIds.length === 0) {
      return;
    }
    _expandedIds.set(allowMultiple() ? enabledIds : [enabledIds[0]]);
  };

  const collapseAll = (): void => {
    if (!collapsible()) {
      const first = _expandedIds()[0];
      _expandedIds.set(first !== undefined ? [first] : []);
      return;
    }
    _expandedIds.set([]);
  };

  const setExpanded = (ids: readonly AccordionId[]): void => {
    const unique = deduplicateIds(ids);
    _expandedIds.set(allowMultiple() ? unique : unique.slice(0, 1));
  };

  const getItemIds = (itemId: AccordionId): AccordionItemDomIds =>
    createAccordionItemIds(id, itemId);

  return {
    id,
    allowMultiple,
    collapsible,
    expandedIds,
    activeId,
    expandedCount,
    isExpanded,
    toggle,
    expand,
    collapse,
    expandAll,
    collapseAll,
    setExpanded,
    getItemIds,
  };
}
