import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { faCog, faEraser, faFilter, faPenSquare, faPlusSquare, faTimes } from '@fortawesome/free-solid-svg-icons';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { from, Subscription } from 'rxjs';
import { WhiteList } from 'src/app/models/whitelist.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { WhiteListEditComponent } from '../../admin-white-list/white-list-edit/white-list-edit.component';
import { LoginService } from 'src/app/services/login.service';

@Component({
    selector: 'app-white-list-list',
    templateUrl: './white-list-list.component.html',
    styleUrls: ['./white-list-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WhiteListListComponent implements OnInit, OnDestroy {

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

  loadingWhiteList: boolean;
  errorLoadingWhiteList: boolean;
  whiteListSubscription: Subscription;

  selectionState: { [row: number]: boolean; };

  selectedIndex: number;
  selectedWhiteList: any;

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

    if (this.whiteListSubscription) {
      this.whiteListSubscription.unsubscribe();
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
    this.selectedWhiteList = this.items[index];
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

  private getFilterWhiteLists(page: number) {

    if (this.whiteListSubscription) {
      this.whiteListSubscription.unsubscribe();
    }
    
    this.loadingWhiteList = true;
    this.errorLoadingWhiteList = false;

    this.whiteListSubscription = this.adminService.getFilterWhiteList(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, whitelist: WhiteList[] }) => {
          this.items = response.whitelist.slice();
          this.items = this.items.map(
            pkt => {

              return {
                ...pkt
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingWhiteList = false;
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
          this.loadingWhiteList = false;
          this.errorLoadingWhiteList = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  pageChanged(page) {

    this.getFilterWhiteLists(page)
  }

  AddWhiteList() {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    const modalRef = this.modalService.open(WhiteListEditComponent, { size: 'lg', centered: true });
    (<WhiteListEditComponent>modalRef.componentInstance).whiteListId = "0";
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean } ) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterWhiteLists(this.currentPage);
        }
      }
    );
  }

  EditWhiteList() {

    if(!this.selectedWhiteList)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    
    const modalRef = this.modalService.open(WhiteListEditComponent, { size: 'lg', centered: true });
    (<WhiteListEditComponent>modalRef.componentInstance).whiteListId = this.selectedWhiteList.id;
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean }) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterWhiteLists(this.currentPage);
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

    this.getFilterWhiteLists(0);
  }

  RemoveWhiteList() {

    if(!this.selectedWhiteList)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.whiteListSubscription) {
      this.whiteListSubscription.unsubscribe();
    }

    this.whiteListSubscription = this.adminService.deleteWhiteList(this.selectedWhiteList.id)
      .subscribe(
        (response: { result: boolean }) => {
          if (response.result) {
            this.notifyUpdateSuccess();
            this.getFilterWhiteLists(this.currentPage);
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

