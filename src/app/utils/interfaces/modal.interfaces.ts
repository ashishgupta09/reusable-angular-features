export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export type ModalVariant = 'default' | 'info' | 'confirm' | 'danger' | 'form';

export interface ModalAction {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  closeOnClick?: boolean;
}

export interface ModalConfig<T = unknown> {
  id?: string;
  title: string;
  subtitle?: string;
  message?: string;
  variant?: ModalVariant;
  size?: ModalSize;
  closable?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  showFooter?: boolean;
  actions?: ModalAction[];
  data?: T;
}

export interface ModalResult<R = unknown> {
  modalId: string;
  actionId: string;
  data?: R;
}
