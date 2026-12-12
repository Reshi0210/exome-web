import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';

import { HomeSidebarService } from '../../services/home-sidebar.service';
import { Router } from '@angular/router';
import { ComponentItem } from 'src/app/models/ComponentItem';
import { ComponentClickedButton } from 'src/app/models/componentClickedButton';

@Component({
    selector: 'app-home-sidebar',
    templateUrl: './home-sidebar.component.html',
    styleUrls: ['./home-sidebar.component.scss'],
    animations: [
        trigger('slide', [
            state('up', style({ height: 0 })),
            state('down', style({ height: '*' })),
            transition('up <=> down', animate(200))
        ])
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HomeSidebarComponent implements OnInit, OnDestroy {
  faCaretDownIcon = faCaretDown;
  menus = [];
  menuState: any = {};

  constructor(private sideBarService: HomeSidebarService,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.menus = this.sideBarService.getMenuList();
    this.menus.forEach(
      (item) => {
        if (item.type === 'dropdown') {
          this.menuState[item.id] = false;
        }
      }
    );
  }

  ngOnDestroy() {
  }

  menuItemClick(menuItem) {
    this.router.navigateByUrl(menuItem.link);
  }


  getState(currentMenu) {
    if (currentMenu.active) {
      return 'down';
    } else {
      return 'up';
    }
  }

  clickedSubMenu(subMenu) {
    if (subMenu.action === 'createComponent') {
      let component: ComponentItem;
      if (subMenu.idCategory) {
        component = new ComponentItem(subMenu, subMenu.title, true, subMenu.idCategory, subMenu.canCirculate);
      }
      const componentClicked: ComponentClickedButton = new ComponentClickedButton(subMenu.title, component);
      this.sideBarService.createNewComponent(componentClicked);
    }
    this.router.navigateByUrl(subMenu.link);
  }
}
