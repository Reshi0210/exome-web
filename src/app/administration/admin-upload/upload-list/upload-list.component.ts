import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes, faUpload } from '@fortawesome/free-solid-svg-icons';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, from } from 'rxjs';
import { Exome } from 'src/app/models/exome.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { saveAs } from 'file-saver'
import { LoginService } from 'src/app/services/login.service';

@Component({
  selector: 'app-upload-list',
  templateUrl: './upload-list.component.html',
  styleUrls: ['./upload-list.component.css']
})
export class UploadListComponent implements OnInit, OnDestroy {

  dataSubscription: Subscription;

  isCollapsed: boolean = false;

  faPlusSquareIcon = faPlusSquare;
  faPenSquareIcon = faPenSquare;
  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;
  faTimesIcon = faTimes;
  faUploadIcon = faUpload;

  filterText = '';

  items: any[];

  loadingExomeList: boolean;
  errorLoadingExomeList: boolean;
  exomeListSubscription: Subscription;

  itemsPerPage = 5;
  currentPage = 0;
  totalItems: number = 0;
  totalPages: number = 1;

  modalSubscription: Subscription;

  currentFilter: any;

  selectedExcelFile: File;

  selectedExcelFileName: string = '';

  genoma: string = "37";

  saveExomeSubscription: Subscription;

  constructor(private messageService: MessageService, private adminService: AdminUsersService,
    private modalService: NgbModal, private userPreferences: UserPreferencesService,
    public loginService: LoginService) { }

  ngOnInit() {
    this.itemsPerPage = this.userPreferences.getItemsPerPage();
    this.initDataFilter();
  }

  ngOnDestroy() {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    if (this.exomeListSubscription) {
      this.exomeListSubscription.unsubscribe();
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    if (this.saveExomeSubscription) {
      this.saveExomeSubscription.unsubscribe();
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

  private getFilterExomeLists(page: number) {

    if (this.exomeListSubscription) {
      this.exomeListSubscription.unsubscribe();
    }

    this.loadingExomeList = true;
    this.errorLoadingExomeList = false;

    this.exomeListSubscription = this.adminService.getFilterExomeList(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, uploadexome: Exome[] }) => {
          this.items = response.uploadexome.slice();
          this.items = this.items.map(
            pkt => {

              return {
                ...pkt
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingExomeList = false;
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
          this.loadingExomeList = false;
          this.errorLoadingExomeList = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  pageChanged(page) {

    this.getFilterExomeLists(page)
  }

  private notifyUpdateSuccess() {
    this.messageService.correctOperation();
  }

  private InitFilter() {
    this.currentFilter = {
      filterText: this.filterText != null && this.filterText != "null" ? this.filterText : "",
      filterProperty: ""
    };

    this.getFilterExomeLists(0);
  }

  onFileExomeChanged(event) {

    if (event.target.files[0]) {

      if (this.modalSubscription) {
        this.modalSubscription.unsubscribe();
      }
      this.selectedExcelFile = event.target.files[0];

      this.selectedExcelFileName = this.selectedExcelFile.name;

      this.modalSubscription = this.adminService.preUpdateExome(this.selectedExcelFile, this.genoma).subscribe((resp: any) => {
        this.SaveExome(this.selectedExcelFileName);
      },
        error => {
          this.messageService.wrongOperation(error.error);
        });

    }
  }

  SaveExome(fileName: string) {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }


    this.dataSubscription = this.adminService.saveExome(fileName).subscribe((resp: any) => {
      this.notifyUpdateSuccess();
      this.getFilterExomeLists(this.currentPage);
    },
      error => {
        this.messageService.wrongOperation(error.error);
      });

  }

  download(id: any, name: any) {

    if (this.saveExomeSubscription) {
      this.saveExomeSubscription.unsubscribe();
    }
    
    this.saveExomeSubscription  = this.adminService.downloadExome(id)
    .subscribe(
      (response: any) =>
      {
        let blob:any = new Blob([response], { type: 'application/xlsx' });
        const url = window.URL.createObjectURL(blob);
        saveAs(blob, name);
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


