import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { faCog, faEraser, faFilter, faPenSquare, faPlusSquare, faTimes } from '@fortawesome/free-solid-svg-icons';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { forkJoin, from, Subscription } from 'rxjs';
import { BlackList } from 'src/app/models/blacklist.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { BlackListEditComponent } from '../black-list-edit/black-list-edit.component';
import { LoginService } from 'src/app/services/login.service';

@Component({
    selector: 'app-black-list-list',
    templateUrl: './black-list-list.component.html',
    styleUrls: ['./black-list-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BlackListListComponent implements OnInit, OnDestroy {

  dataSubscription: Subscription;

  isCollapsed: boolean = false;

  faPlusSquareIcon = faPlusSquare;
  faPenSquareIcon = faPenSquare;
  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;
  faTimesIcon = faTimes;

  filterText = '';

  items: any[];

  loadingBlackList: boolean;
  errorLoadingBlackList: boolean;
  blackListSubscription: Subscription;

  selectionState: { [row: number]: boolean; };

  selectedIndex: number;
  selectedBlackList: any;

  itemsPerPage = 5;
  currentPage = 0;
  totalItems: number = 0;
  totalPages: number = 1;

  modalSubscription: Subscription;

  currentFilter: any;

  constructor(private messageService: MessageService, private adminService: AdminUsersService, 
    private modalService: NgbModal, private userPreferences: UserPreferencesService,
    public loginService: LoginService) { }

    ngOnInit() {
    this.itemsPerPage = this.userPreferences.getItemsPerPage();
    this.initSelectionStatus();
    this.initDataFilter();
  }

  ngOnDestroy() {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    if (this.blackListSubscription) {
      this.blackListSubscription.unsubscribe();
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
  }

  FilterAction(actionId: string) {
    switch (actionId) {
      case 'filter':
        this.InitFilter();
        break;
      case 'clean':
        this.filterText = "";
        break;
    }
  }

  private initDataFilter() {
    
    this.InitFilter();

  }

  onSelect(index) {
    this.initSelectionStatus();
    this.selectionState[index] = true;
    this.selectedBlackList = this.items[index];
    this.selectedIndex = index;
  }

  private initSelectionStatus() {
    this.selectionState = {};
    if (this.items) {
      this.items.forEach((item: any, index: number) => {
        this.selectionState[index] = false;
      });
    }
  }

  private getFilterBlackLists(page: number) {

    if (this.blackListSubscription) {
      this.blackListSubscription.unsubscribe();
    }
    
    this.loadingBlackList = true;
    this.errorLoadingBlackList = false;

    this.blackListSubscription = this.adminService.getFilterBlackList(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, blacklist: BlackList[] }) => {
          this.items = response.blacklist.slice();
          this.items = this.items.map(
            pkt => {

              return {
                ...pkt
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingBlackList = false;
          this.totalPages = 
               (response.total > 0) ? 
               ((response.total > this.itemsPerPage) ? 
                ( (Math.floor(response.total/ this.itemsPerPage) + (
                  ((response.total/ this.itemsPerPage) != 0 ) ?
                   1 
                   : 0)))
                : 1) 
               : 1;
        },
        (error: HttpErrorResponse) => {
          this.loadingBlackList = false;
          this.errorLoadingBlackList = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  pageChanged(page) {

    this.getFilterBlackLists(page)
  }

  AddBlackList() {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    const modalRef = this.modalService.open(BlackListEditComponent, { size: 'lg', centered: true });
    (<BlackListEditComponent>modalRef.componentInstance).blackListId = "0";
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean } ) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterBlackLists(this.currentPage);
        }
      }
    );
  }

  EditBlackList() {

    if(!this.selectedBlackList)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    
    const modalRef = this.modalService.open(BlackListEditComponent, { size: 'lg', centered: true });
    (<BlackListEditComponent>modalRef.componentInstance).blackListId = this.selectedBlackList.id;
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean }) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterBlackLists(this.currentPage);
        }
      }
    );

  }
  private notifyUpdateSuccess() {
    this.messageService.correctOperation();
  }

  private InitFilter()
  {
    this.currentFilter = {
      filterText: this.filterText != null && this.filterText != "null" ? this.filterText : "",
      filterProperty: ""
    };

    this.getFilterBlackLists(0);
  }

  RemoveBlackList() {

    if(!this.selectedBlackList)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.blackListSubscription) {
      this.blackListSubscription.unsubscribe();
    }

    this.blackListSubscription = this.adminService.deleteBlackList(this.selectedBlackList.id)
      .subscribe(
        (response: { result: boolean }) => {
          if (response.result) {
            this.notifyUpdateSuccess();
            this.getFilterBlackLists(this.currentPage);
          }
        },
        (error: HttpErrorResponse) => {

          console.log("error: HttpErrorResponse")
          console.log(error)

          this.messageService.wrongOperation(error.error);
        }
      );
  }
}

