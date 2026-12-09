import { NgModule } from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';

import {LoginComponent} from './login/login.component';
import {SecurityRoutingModule} from './security-routing/security-routing.module';
import {CommonsModule} from '../commons/commons.module';

@NgModule({
  declarations: [
   LoginComponent
  ],
  imports: [
    CommonModule,
    SecurityRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    CommonsModule
  ],
  exports: []
})
export class SecurityModule { }
