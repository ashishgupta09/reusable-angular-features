export type ToastType = 'success' | 'error' | 'warning' | 'info';

export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center';

export interface ToastAction {
  label: string;
  callback?: () => void;
}

export interface ToastConfig {
  id?: string;
  title?: string;
  message: string;
  type?: ToastType;
  /** Auto-dismiss delay in milliseconds. Set to `0` to keep the toast open until dismissed. */
  duration?: number;
  dismissible?: boolean;
  action?: ToastAction;
}

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  type: ToastType;
  duration: number;
  dismissible: boolean;
  action?: ToastAction;
}
