import { EventEmitter, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import {
  faChartArea, faCog
} from '@fortawesome/free-solid-svg-icons';
import { map, tap } from 'rxjs/operators';

import { ComponentClickedButton } from '../models/componentClickedButton';
import { environment } from 'src/environments/environment';
import { SidebarConfig } from '../models/sidebar-config.interface';
import { LoginService } from './login.service';

@Injectable({
  providedIn: 'root'
})
export class HomeSidebarService {
  toggled = true;
  sideBarHide = new EventEmitter<boolean>();
  componentNew: BehaviorSubject<ComponentClickedButton> = new BehaviorSubject<ComponentClickedButton>(null);

  menus: any[] = [];
  actualState = true;

  constructor(private loginService: LoginService,
    private http: HttpClient) {
  }

  toggle() {
    this.toggled = !this.toggled;
  }

  getSidebarState() {
    return this.toggled;
  }

  setSidebarState(state: boolean) {
    this.toggled = state;
    this.sideBarHide.emit(this.toggled);
  }

  getMenuList() {
    return this.menus;
  }

  createNewComponent(componentClicked: ComponentClickedButton) {
    this.componentNew.next(componentClicked);
  }

  public setSidebarConfiguration(): Observable<boolean> {
    return of({ admin: true })
      .pipe(
        tap((config: SidebarConfig) => this.buildSideBar(config)),
        map(() => true)
      );
  }

  private buildSideBar(sidebarConfiguration: SidebarConfig): void {

    const adminSubMenu = this.buildAdministrationSubMenu(sidebarConfiguration);

    this.menus = [
      {
        title: 'Graphics',
        icon: faChartArea,
        link: 'app/dashboard',
        type: 'header',
        id: 'dashboard'
      }
    ];
    if (adminSubMenu) {
      this.menus.push(adminSubMenu);
    }

  }

  private buildAdministrationSubMenu(sidebarConfiguration: SidebarConfig): any {
    const adminSubMenu: { id: string, title: string, icon: any, type: string, badge: any, submenus: any[] } = {
      title: 'Management',
      icon: faCog,
      type: 'dropdown',
      id: 'administration',
      badge: {
        text: '30',
        class: 'badge-danger'
      },
      submenus: []
    };

    if (this.loginService.isHavePermission("ROLE_ADMIN")) {
      adminSubMenu.submenus.push(
        {
          title: 'Users',
          link: 'app/admin/employees',
          type: 'simple'
        }
      );
    }

    adminSubMenu.submenus.push(
      {
        title: 'White List',
        link: 'app/admin/white',
        type: 'simple'
      }
    );

    adminSubMenu.submenus.push(
      {
        title: 'Black List',
        link: 'app/admin/black',
        type: 'simple'
      }
    );

    adminSubMenu.submenus.push(
      {
        title: 'Keywords',
        link: 'app/admin/keywords',
        type: 'simple'
      }
    );

    adminSubMenu.submenus.push(
      {
        title: 'Uploads',
        link: 'app/admin/uploads',
        type: 'simple'
      }
    );

    adminSubMenu.submenus.push(
      {
        title: 'Filters',
        link: 'app/admin/filters',
        type: 'simple'
      }
    );

    adminSubMenu.submenus.push(
      {
        title: 'Filter Performed',
        link: 'app/admin/generated',
        type: 'simple'
      }
    );

 /*   adminSubMenu.submenus.push(
      {
        title: 'Confront Genes',
        link: 'app/admin/confront',
        type: 'simple'
      }
    ); */

    adminSubMenu.submenus.push(
      {
        title: 'User Guide',
        link: 'app/admin/uguide',
        type: 'simple'
      }
    );



    return adminSubMenu.submenus.length === 0 ? null : adminSubMenu;
  }
}
