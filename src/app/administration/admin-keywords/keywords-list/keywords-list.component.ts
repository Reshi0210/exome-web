import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, from } from 'rxjs';
import { Keyword } from 'src/app/models/keyword.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { KeywordsEditComponent } from '../keywords-edit/keywords-edit.component';

@Component({
    selector: 'app-keywords-list',
    templateUrl: './keywords-list.component.html',
    styleUrls: ['./keywords-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class KeywordsListComponent implements OnInit, OnDestroy {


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

  loadingKeywordList: boolean;
  errorLoadingKeywordList: boolean;
  keywordListSubscription: Subscription;

  selectionState: { [row: number]: boolean; };

  selectedIndex: number;
  selectedKeyword: any;

  itemsPerPage = 5;
  currentPage = 0;
  totalItems: number = 0;
  totalPages: number = 1;

  modalSubscription: Subscription;

  currentFilter: any;

  constructor(private messageService: MessageService, private adminService: AdminUsersService, 
    private modalService: NgbModal, private userPreferences: UserPreferencesService) { }

    ngOnInit() {
    this.itemsPerPage = this.userPreferences.getItemsPerPage();
    this.initSelectionStatus();
    this.initDataFilter();
  }

  ngOnDestroy() {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    if (this.keywordListSubscription) {
      this.keywordListSubscription.unsubscribe();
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
    this.selectedKeyword = this.items[index];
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

  private getFilterKeywordLists(page: number) {

    if (this.keywordListSubscription) {
      this.keywordListSubscription.unsubscribe();
    }
    
    this.loadingKeywordList = true;
    this.errorLoadingKeywordList = false;

    this.keywordListSubscription = this.adminService.getFilterKeyword(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, keywords: Keyword[] }) => {
          this.items = response.keywords.slice();
          this.items = this.items.map(
            pkt => {

              return {
                ...pkt
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingKeywordList = false;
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
          this.loadingKeywordList = false;
          this.errorLoadingKeywordList = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  pageChanged(page) {

    this.getFilterKeywordLists(page)
  }

  AddKeywordList() {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    const modalRef = this.modalService.open(KeywordsEditComponent, { size: 'lg', centered: true });
    (<KeywordsEditComponent>modalRef.componentInstance).keywordId = "0";
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean } ) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterKeywordLists(this.currentPage);
        }
      }
    );
  }

  EditKeywordList() {

    if(!this.selectedKeyword)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    
    const modalRef = this.modalService.open(KeywordsEditComponent, { size: 'lg', centered: true });
    (<KeywordsEditComponent>modalRef.componentInstance).keywordId = this.selectedKeyword.id;
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean }) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterKeywordLists(this.currentPage);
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

    this.getFilterKeywordLists(0);
  }

  RemoveKeywordList() {

    if(!this.selectedKeyword)
    {
      var message: string = "Select item.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.keywordListSubscription) {
      this.keywordListSubscription.unsubscribe();
    }

    this.keywordListSubscription = this.adminService.deleteKeyword(this.selectedKeyword.id)
      .subscribe(
        (response: { result: boolean }) => {
          if (response.result) {
            this.notifyUpdateSuccess();
            this.getFilterKeywordLists(this.currentPage);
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


