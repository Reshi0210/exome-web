import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';
import { Subscription, timer } from 'rxjs';
import { FilterExome } from 'src/app/models/filterExome.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { saveAs } from 'file-saver'

/** Cada cuánto se recarga el listado mientras haya filtros en espera o procesándose. */
export const FILTER_POLL_MS = 5000;

@Component({
  selector: 'app-filter-status-list',
  templateUrl: './filter-status-list.component.html',
  styleUrls: ['./filter-status-list.component.css']
})
export class FilterStatusListComponent implements OnInit, OnDestroy {

  dataSubscription: Subscription;

  isCollapsed: boolean = false;

  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;

  filterText = '';

  items: any[];

  loadingFilterExome: boolean;
  errorLoadingFilterExome: boolean;
  filterExomeSubscription: Subscription;
  selectedItem:any;
  selectedFilePath:string;

  itemsPerPage = 5;
  currentPage = 0;
  totalItems: number = 0;
  totalPages: number = 1;

  currentFilter: any;

  saveExomeSubscription: Subscription;

  pollSubscription: Subscription;

  constructor(private messageService: MessageService, private adminService: AdminUsersService, 
    private userPreferences: UserPreferencesService, private sanitizer: DomSanitizer) { }

    ngOnInit() {
    this.itemsPerPage = this.userPreferences.getItemsPerPage();
    this.initDataFilter();
  }

  ngOnDestroy() {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    if (this.filterExomeSubscription) {
      this.filterExomeSubscription.unsubscribe();
    }

    if (this.saveExomeSubscription) {
      this.saveExomeSubscription.unsubscribe();
    }

    this.stopPolling();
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

  /** `silent`: recarga del polling, sin spinner ni aviso de error. */
  private getFilterExomes(page: number, silent = false) {

    if (this.filterExomeSubscription) {
      this.filterExomeSubscription.unsubscribe();
    }
    this.stopPolling();
    
    if (!silent) {
      this.loadingFilterExome = true;
      this.errorLoadingFilterExome = false;
    }

    this.filterExomeSubscription = this.adminService.getFilterExomePerformedList(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, filterexome: FilterExome[] }) => {
          this.items = response.filterexome.slice();
          this.items = this.items.map(
            pkt => {

              return {
                ...pkt
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingFilterExome = false;
          this.totalPages = 
               (response.total > 0) ? 
               ((response.total > this.itemsPerPage) ? 
                ( (Math.floor(response.total/ this.itemsPerPage) + (
                  ((response.total/ this.itemsPerPage) != 0 ) ?
                   1 
                   : 0)))
                : 1) 
               : 1;
          this.schedulePolling();
        },
        (error: HttpErrorResponse) => {
          if (silent) {
            return; // se reintenta al volver a la pantalla
          }
          this.loadingFilterExome = false;
          this.errorLoadingFilterExome = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  /** Hay filtros sin terminar en la página: volver a pedir el listado dentro de FILTER_POLL_MS. */
  private schedulePolling() {
    const pending = (this.items || []).some(item => item.status === 'Waiting' || item.status === 'Processing');
    if (pending) {
      this.pollSubscription = timer(FILTER_POLL_MS).subscribe(() => this.getFilterExomes(this.currentPage, true));
    }
  }

  private stopPolling() {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
      this.pollSubscription = null;
    }
  }

  pageChanged(page) {

    this.getFilterExomes(page)
  }

  private InitFilter()
  {
    this.currentFilter = {
      filterText: this.filterText != null && this.filterText != "null" ? this.filterText : "",
      filterProperty: ""
    };

    this.getFilterExomes(0);
  }

  download(id: any, name: any) {

    if (this.saveExomeSubscription) {
      this.saveExomeSubscription.unsubscribe();
    }
    
    this.saveExomeSubscription  = this.adminService.downloadFilterExome(id)
    .subscribe(
      (response: any) =>
      {
        let blob:any = new Blob([response], { type: 'application/xlsx' });
        const url = window.URL.createObjectURL(blob);
        saveAs(blob, name + '.xlsx');
      },
      (error: HttpErrorResponse) => {
  
        console.log("error: HttpErrorResponse")
        console.log(error)
  
        var message: string = "It was not possible to obtain the data.";
        this.messageService.generalMessage(false, message);
      }
    );
  }


}

