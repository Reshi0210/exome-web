import { Injectable } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  success: boolean;
}

/** Avisos visibles a la vez; al superarlo se quita el más antiguo. */
export const MAX_TOASTS = 4;

/** Tiempo hasta que el aviso se cierra solo (ms). */
export const TOAST_DELAY_MS = 30000;

/**
 * Avisos de la aplicación. Los pinta ToastContainerComponent (en AppComponent).
 * Mantiene la API que usaban las pantallas con angular-notifier.
 */
@Injectable({
  providedIn: 'root'
})
export class MessageService {

  toasts: Toast[] = [];

  private nextId = 0;

  correctOperation() {
    this.notify({message: "La operación fue realizada correctamente.", success: true});
  }

  /** `error` suele ser `error.error` de un HttpErrorResponse: ErrorMessageInterceptor lo deja como texto. */
  wrongOperation(error: any) {
    const message = typeof error === 'string' && error ? error : 'Se ha producido un error.';
    this.notify({message: message, success: false});
  }

  generalMessage(success: boolean, message: string) {
    this.notify({message: message, success: success});
  }

  remove(toast: Toast) {
    this.toasts = this.toasts.filter(t => t.id !== toast.id);
  }

  private notify(response: {message: string, success: boolean}) {
    const toast: Toast = {id: this.nextId++, message: response.message, success: response.success};
    this.toasts = [...this.toasts, toast].slice(-MAX_TOASTS);
  }
}
