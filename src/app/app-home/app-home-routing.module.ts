import { NgModule } from '@angular/core';
import { RouterModule, Routes} from '@angular/router';
import {AppHomeComponent} from './app-home.component';

const routes: Routes = [
  {
    path: '', component: AppHomeComponent,
    children: [
      {path: 'dashboard', loadChildren: () => import ('src/app/dashboard/dashboard.module').then(m => m.DashboardModule)},
      {path: 'admin', loadChildren: () => import ('src/app/administration/administration.module').then(m => m.AdministrationModule)}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
  declarations: []
})
export class AppHomeRoutingModule { }
