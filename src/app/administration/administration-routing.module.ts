import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BlackListListComponent } from './admin-black-list/black-list-list/black-list-list.component';
import { EmployeeListComponent } from './admin-employees/employee-list/employee-list.component';
import { FilterStatusListComponent } from './admin-filter-status/filter-status-list/filter-status-list.component';
import { FilterListComponent } from './admin-filter/filter-list/filter-list.component';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { KeywordsListComponent } from './admin-keywords/keywords-list/keywords-list.component';
import { UploadListComponent } from './admin-upload/upload-list/upload-list.component';
import { WhiteListListComponent } from './admin-white-list/white-list-list/white-list-list.component';
import { AdminConfrontConfrontGenesComponent } from './admin-confront-confront-genes/admin-confront-confront-genes.component';
import { UserGuideComponent } from './user-guide/user-guide.component';
import { RegisterComponent } from '../register/register.component';

const administrationRoutes: Routes = [
  { 
    path: '', component: AdminHomeComponent, children: [
       { path: 'employees', component: EmployeeListComponent },
       { path: 'white', component: WhiteListListComponent },
       { path: 'black', component: BlackListListComponent },
       { path: 'keywords', component: KeywordsListComponent },
       { path: 'uploads', component: UploadListComponent },
       { path: 'filters', component: FilterListComponent },
       { path: 'generated', component: FilterStatusListComponent },
       { path: 'confront', component: AdminConfrontConfrontGenesComponent},
       { path: 'uguide', component: UserGuideComponent}
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(administrationRoutes)
  ],
  exports: [
    RouterModule
  ],
})
export class AdministrationRoutingModule { }
