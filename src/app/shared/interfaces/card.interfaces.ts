import { RecordStatus } from '../enums/domain.enums';

export type CardVariant = 'default' | 'compact' | 'horizontal' | 'featured';

export type CardStatus = RecordStatus | 'Active' | 'Inactive' | 'Pending';

export interface CardAction {
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  icon?: string;
  disabled?: boolean;
}

export interface DynamicCard {
  id: number;
  title: string;
  description?: string;
  image?: string;
  category?: string;
  status?: CardStatus;
  variant?: CardVariant;
  price?: number;
  rating?: number;
  author?: string;
  date?: string;
  tags?: string[];
  actions?: CardAction[];
}
