import { CardStatus, CardVariant, DynamicCard } from '../../../shared/interfaces/card.interfaces';

export interface CreateCatalogCardPayload extends Record<string, unknown> {
  title: string;
  description: string;
  category: string;
  status: CardStatus;
  variant: CardVariant;
}

export interface CatalogStatusChangeEvent {
  cardIds: number[];
  status: CardStatus;
}

export const INITIAL_CATALOG_CARDS: DynamicCard[] = [
  {
    id: 1,
    title: 'Design System Starter Kit',
    description:
      'Modular UI primitives with accessible tokens, responsive grids, and themeable surfaces.',
    category: 'Product',
    status: 'Active',
    variant: 'featured',
    price: 2499,
    rating: 4.9,
    author: 'Design Ops',
    date: 'Dec 2026',
    tags: ['UI Kit', 'Tokens', 'SCSS'],
    actions: [
      { label: 'Preview', type: 'primary' },
      { label: 'Details', type: 'secondary' },
    ],
  },
  {
    id: 2,
    title: 'Angular Signals Workshop',
    description: 'Hands-on guide to reactive inputs, computed state, and clean component APIs.',
    category: 'Course',
    status: 'Active',
    variant: 'default',
    price: 1299,
    rating: 4.8,
    author: 'Aarav Mehta',
    date: '18 Dec 2026',
    tags: ['Angular', 'Signals'],
    actions: [{ label: 'Enroll', type: 'primary' }],
  },
  {
    id: 3,
    title: 'Release Checklist v2.4',
    description: 'Pre-deployment audit items awaiting final QA sign-off.',
    category: 'Operations',
    status: 'Pending',
    variant: 'compact',
    author: 'Release Team',
    date: '21 Dec 2026',
    tags: ['QA', 'Checklist'],
    actions: [
      { label: 'Approve', type: 'primary' },
      { label: 'Reject', type: 'danger' },
    ],
  },
  {
    id: 4,
    title: 'Legacy Billing Adapter',
    description: 'Scheduled for deprecation after migration to the unified webhook pipeline.',
    category: 'Service',
    status: 'Inactive',
    variant: 'horizontal',
    author: 'Platform Team',
    date: 'Nov 2026',
    tags: ['Backend', 'Deprecated'],
    actions: [{ label: 'Remove', type: 'danger', disabled: true }],
  },
];
