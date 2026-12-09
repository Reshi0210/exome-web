import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbTooltipModule, NgbDropdownModule} from '@ng-bootstrap/ng-bootstrap';
import {MatSidenavModule} from '@angular/material/sidenav';

import {AppHomeComponent} from './app-home.component';
import {HomeSidebarComponent} from './home-sidebar/home-sidebar.component';
import {AppHomeRoutingModule} from './app-home-routing.module';
import {CommonsModule} from '../commons/commons.module';
import {HomeHeaderComponent} from './home-header/home-header.component';
import {DashboardModule} from '../dashboard/dashboard.module';


@NgModule({
  imports: [
    CommonModule,
    AppHomeRoutingModule,
    NgbTooltipModule,
    NgbDropdownModule,
    DashboardModule,
    CommonsModule,
    MatSidenavModule
  ],
  exports: [],
  declarations: [AppHomeComponent, HomeHeaderComponent, HomeSidebarComponent],
  providers: []
})
export class AppHomeModule {
}
