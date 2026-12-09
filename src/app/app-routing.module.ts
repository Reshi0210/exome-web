import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotFoundComponent } from './not-found/not-found.component';
import { AuthGuard } from './security/auth-guard.service';
import { RegisterComponent } from './register/register.component';
import { ActivateMessageComponent } from './activate-message/activate-message.component';
import { PasswordChangeRequestComponent } from './password-change-request/password-change-request.component';
import { PassResetComponent } from './pass-reset/pass-reset.component';

const appRoutes: Routes = [

  { path: 'register', component: RegisterComponent },
  { path: 'message', component: ActivateMessageComponent },
  { path: 'pass-request', component: PasswordChangeRequestComponent},
  { path: 'reset-password', component: PassResetComponent},
  
  {
    path: 'app',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    loadChildren: () => import ('src/app/app-home/app-home.module').then(m => m.AppHomeModule)
  },
  { path: 'login', loadChildren: () => import ('src/app/security/security.module').then(m => m.SecurityModule) },
  { path: '', redirectTo: 'app/dashboard', pathMatch: 'full' },
  { path: '**', component: NotFoundComponent },

];

@NgModule({
  imports: [RouterModule.forRoot(appRoutes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
