import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes, faUpload } from '@fortawesome/free-solid-svg-icons';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, timer } from 'rxjs';
import { Exome } from 'src/app/models/exome.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { saveAs } from 'file-saver'
import { LoginService } from 'src/app/services/login.service';

/** Límites de la subida (FRONTEND_INTEGRACION.md §6, subida de exomas). */
export const UPLOAD_MAX_BYTES = 42991616; // 41 MB
export const UPLOAD_EXTENSION = '.xlsx';
/** Cada cuánto se recarga el listado mientras haya subidas en espera o procesándose. */
export const UPLOAD_POLL_MS = 5000;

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

  pollSubscription: Subscription;

  @ViewChild('fileExome') fileExomeInput: ElementRef<HTMLInputElement>;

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
  private getFilterExomeLists(page: number, silent = false) {

    if (this.exomeListSubscription) {
      this.exomeListSubscription.unsubscribe();
    }
    this.stopPolling();

    if (!silent) {
      this.loadingExomeList = true;
      this.errorLoadingExomeList = false;
    }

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
          this.schedulePolling();
        },
        (error: HttpErrorResponse) => {
          if (silent) {
            return; // se reintenta al volver a la pantalla o al subir otro fichero
          }
          this.loadingExomeList = false;
          this.errorLoadingExomeList = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  /** Hay subidas sin terminar en la página: volver a pedir el listado dentro de UPLOAD_POLL_MS. */
  private schedulePolling() {
    const pending = (this.items || []).some(item => item.status === 'Waiting' || item.status === 'Processing');
    if (pending) {
      this.pollSubscription = timer(UPLOAD_POLL_MS).subscribe(() => this.getFilterExomeLists(this.currentPage, true));
    }
  }

  private stopPolling() {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
      this.pollSubscription = null;
    }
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

  selectExomeFile() {
    this.fileExomeInput.nativeElement.click();
  }

  /** null si el fichero se puede subir; si no, el motivo. */
  validateExomeFile(file: File): string | null {
    if (!file.name.toLowerCase().endsWith(UPLOAD_EXTENSION)) {
      return 'Solo se admiten ficheros .xlsx.';
    }
    if (file.size > UPLOAD_MAX_BYTES) {
      return 'El fichero supera el tamaño máximo (41 MB).';
    }
    return null;
  }

  onFileExomeChanged(event) {

    const file: File = event.target.files[0];
    // Vaciar el input para poder volver a elegir el mismo fichero (p. ej. tras un error)
    event.target.value = '';

    if (file) {

      const invalid = this.validateExomeFile(file);
      if (invalid) {
        this.messageService.generalMessage(false, invalid);
        return;
      }

      if (this.modalSubscription) {
        this.modalSubscription.unsubscribe();
      }
      this.selectedExcelFile = file;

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


