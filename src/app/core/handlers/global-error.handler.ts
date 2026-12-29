import { ErrorHandler, inject, Injectable, NgZone } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly toastService = inject(ToastService);
  private readonly ngZone = inject(NgZone);

  handleError(error: unknown): void {
    const message = this.extractErrorMessage(error);
    console.error('[GlobalErrorHandler]', error);

    this.ngZone.run(() => {
      this.toastService.error(message, 'Unexpected Error');
    });
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }
    if (typeof error === 'string' && error.trim()) {
      return error;
    }
    return 'An unexpected application error occurred. Please try again.';
  }
}
