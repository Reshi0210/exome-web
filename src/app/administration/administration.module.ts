 import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { AdministrationRoutingModule } from './administration-routing.module';
import {CommonsModule} from '../commons/commons.module';
import { AppNgbModule } from '../ngb/app-ngb.module';
import { EmployeeListComponent } from './admin-employees/employee-list/employee-list.component';
import { EmployeeEditComponent } from './admin-employees/employee-edit/employee-edit.component';
import { BlackListListComponent } from './admin-black-list/black-list-list/black-list-list.component';
import { BlackListEditComponent } from './admin-black-list/black-list-edit/black-list-edit.component';
import { WhiteListListComponent } from './admin-white-list/white-list-list/white-list-list.component';
import { WhiteListEditComponent } from './admin-white-list/white-list-edit/white-list-edit.component';
import { KeywordsEditComponent } from './admin-keywords/keywords-edit/keywords-edit.component';
import { KeywordsListComponent } from './admin-keywords/keywords-list/keywords-list.component';
import { UploadListComponent } from './admin-upload/upload-list/upload-list.component';
import { FilterListComponent } from './admin-filter/filter-list/filter-list.component';
import { FilterStatusListComponent } from './admin-filter-status/filter-status-list/filter-status-list.component';
import { AdminConfrontConfrontGenesComponent } from './admin-confront-confront-genes/admin-confront-confront-genes.component';
import { UserGuideComponent } from './user-guide/user-guide.component';


@NgModule({
  imports: [
    CommonModule,
    AppNgbModule,
    AdministrationRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    CommonsModule
  ],
  declarations: [
    AdminHomeComponent,
    EmployeeListComponent,
    EmployeeEditComponent,
    BlackListListComponent,
    BlackListEditComponent,
    WhiteListListComponent,
    WhiteListEditComponent,
    KeywordsEditComponent,
    KeywordsListComponent,
    UploadListComponent,
    FilterListComponent,
    FilterStatusListComponent,
    AdminConfrontConfrontGenesComponent,
    UserGuideComponent
  ],
  entryComponents: [
    EmployeeEditComponent,
    BlackListEditComponent,
    WhiteListEditComponent
  ],
  providers: [
  ]
})
export class AdministrationModule { }
