import { Component, ChangeDetectionStrategy } from '@angular/core';

import { MessageService, Toast, TOAST_DELAY_MS } from '../services/message.service';

/**
 * Pinta los avisos de MessageService abajo a la derecha.
 * Se cierran solos, al hacer clic o con el botón; con el ratón encima no se cierran.
 */
@Component({
    selector: 'app-toast-container',
    templateUrl: './toast-container.component.html',
    styleUrls: ['./toast-container.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ToastContainerComponent {

  readonly delay = TOAST_DELAY_MS;

  /** Ids de los avisos que tienen el ratón encima. */
  hovered = new Set<number>();

  constructor(public messageService: MessageService) { }

  close(toast: Toast) {
    this.hovered.delete(toast.id);
    this.messageService.remove(toast);
  }

  trackById(_: number, toast: Toast) {
    return toast.id;
  }
}
