import { NgModule } from '@angular/core';
import {
  NgbDropdownModule,
  NgbTooltipModule,
  NgbModalModule,
  NgbCollapseModule,
  NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  imports: [
    NgbDropdownModule,
    NgbTooltipModule,
    NgbModalModule,
    NgbCollapseModule,
    NgbTypeaheadModule
  ],
  exports: [
    NgbDropdownModule,
    NgbTooltipModule,
    NgbModalModule,
    NgbCollapseModule,
    NgbTypeaheadModule
  ]
})
export class AppNgbModule { }
