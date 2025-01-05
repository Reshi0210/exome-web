import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import {HttpClientModule} from '@angular/common/http';
import { NotifierModule } from 'angular-notifier';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { JwtModule } from '@auth0/angular-jwt';
import { ConfirmationModalService } from './services/confirmation-modal/confirmation-modal.service';
import { httpInterceptorProviders } from './services/interceptors/interceptors.barrel';
import { ConfirmationModalComponent } from './services/confirmation-modal/confirmation-modal/confirmation-modal.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { RegisterComponent } from './register/register.component';
import { ActivateMessageComponent } from './activate-message/activate-message.component';
import { PasswordChangeRequestComponent } from './password-change-request/password-change-request.component';
import { PassResetComponent } from './pass-reset/pass-reset.component';

@NgModule({
  declarations: [
    AppComponent,
    ConfirmationModalComponent,
    NotFoundComponent,
    RegisterComponent,
    ActivateMessageComponent,
    PasswordChangeRequestComponent,
    PassResetComponent
  ],
  entryComponents: [ConfirmationModalComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FontAwesomeModule,
    NgbModalModule,
    FormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    NotifierModule.withConfig({
      position: {
        horizontal: {
          position: 'right',
          distance: 12
        },
        vertical: {
          position: 'bottom',
          distance: 60,
          gap: 10
        }
      },
      behaviour: {
        autoHide: 30000,
        onClick: 'hide',
        onMouseover: 'pauseAutoHide',
        showDismissButton: true,
        stacking: 4
      }
    }),
    JwtModule.forRoot({
      config: {
        tokenGetter:  () => localStorage.getItem('usertoken')
      }
    })
  ],
  providers: [
    ConfirmationModalService,
    httpInterceptorProviders
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
