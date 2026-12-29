import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Model } from './shared/components/model/model';
import { Toast } from './shared/components/toast/toast';
import { ModalService } from './shared/services/modal.service';
import { ModalResult } from './utils/interfaces/modal.interfaces';

@Component({
  imports: [
    RouterOutlet,
    Model,
    Toast
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly modalService = inject(ModalService);

  protected onServiceModalAction(modalId: string, result: ModalResult): void {
    this.modalService.close(modalId, result);
  }
}
