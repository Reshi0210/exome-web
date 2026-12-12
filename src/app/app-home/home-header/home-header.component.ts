import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { faLanguage, faBell, faSignOutAlt, faUserCircle, faBars } from '@fortawesome/free-solid-svg-icons';

import { LoginService } from '../../services/login.service';
import { HomeSidebarService } from '../../services/home-sidebar.service';
import { UserPreferencesService } from '../../services/user-preferences.service';
import { MessageService } from '../../services/message.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-home-header',
    templateUrl: './home-header.component.html',
    styleUrls: ['./home-header.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HomeHeaderComponent implements OnInit, OnDestroy {
  faBarsIcon = faBars;
  faLanguageIcon = faLanguage;
  faBellIcon = faBell;
  faSignOutIcon = faSignOutAlt;
  faUserCircleIcon = faUserCircle;
  username: string;
  userImage: any;
  alertNumber = 0;
  bellDataChangeSubscription: Subscription;

  logOutSubscription: Subscription;

  constructor(private login: LoginService,
    private router: Router,
    private sideBarService: HomeSidebarService,
    private userPreferencesService: UserPreferencesService,
    private messageService: MessageService
  ) {
  }

  ngOnInit() {
    this.setUsername();
  }

  ngOnDestroy() {
    if (this.bellDataChangeSubscription) {
      this.bellDataChangeSubscription.unsubscribe();
    }

    if (this.logOutSubscription) {
      this.logOutSubscription.unsubscribe();
    }
  }

  hideSideBar() {
    const sideBarState = this.sideBarService.getSidebarState();
    this.sideBarService.setSidebarState(!sideBarState);
  }

  logout() {

    this.login.logout();
    this.router.navigate(['/login']);
  }

  private setUsername(): void {
    this.username = this.userPreferencesService.getUsername();
  }
}
