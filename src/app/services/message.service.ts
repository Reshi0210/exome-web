import { Injectable } from '@angular/core';
import { NotifierService } from 'angular-notifier';

@Injectable({
  providedIn: 'root'
})
export class MessageService {

  constructor(private notifierService: NotifierService) {
  }

  correctOperation() {
    this.notify({message: "La operación fue realizada correctamente.", success: true});
  }

  wrongOperation(error: any) {
    this.notify({message: error, success: false});
  }

  generalMessage(success: boolean, message: string) {
    this.notify({message: message, success: success});
  }

  private notify(response: {message: string, success: boolean}) {
    if (response.success) {
      this.notifierService.show( {
        type: 'success',
        message: response.message,
      } );
    } else {
      this.notifierService.show( {
        type: 'error',
        message: response.message,
      } );
    }
  }
}
