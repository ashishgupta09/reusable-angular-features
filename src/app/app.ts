import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ModalService } from './core/services/modal.service';
import { Modal } from './shared/components/modal/modal';
import { Toast } from './shared/components/toast/toast';
import { ModalResult } from './shared/interfaces/modal.interfaces';

@Component({
  imports: [RouterOutlet, Modal, Toast],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly modalService = inject(ModalService);

  protected onServiceModalAction(modalId: string, result: ModalResult): void {
    this.modalService.close(modalId, result);
  }
}
