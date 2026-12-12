import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { faCog } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import { Patient } from 'src/app/models/patient.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';

/**
 * Umbrales de los filtros que los usan (FRONTEND_INTEGRACION.md §6, filtrado):
 * checkbox del filtro -> [control del formulario, tipo]. 'int' = profundidad (entero >= 0);
 * 'ratio' = Var/Depth (decimal entre 0 y 1, se acepta coma).
 */
export const FILTER_THRESHOLDS: { [checkbox: string]: [string, 'int' | 'ratio'][] } = {
  cb2: [['cb2depth1', 'int'], ['cb2vardepth2', 'ratio'], ['cb2depth2', 'int']],
  cb4: [['cb4vardepth1', 'ratio'], ['cb4vardepth2', 'ratio'], ['cb4depth1', 'int']],
  cb5: [['cb5vardepth1', 'ratio'], ['cb5vardepth2', 'ratio'], ['cb5depth1', 'int']],
};

/** Valor del umbral como número, o null si no es válido (el back usaría su valor por defecto sin avisar). */
export function parseThreshold(value: any, kind: 'int' | 'ratio'): number | null {
  const text = String(value ?? '').trim().replace(',', '.');
  if (kind === 'int') {
    return /^\d+$/.test(text) ? Number(text) : null;
  }
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(text)) {
    return null;
  }
  const n = Number(text);
  return n >= 0 && n <= 1 ? n : null;
}

@Component({
    selector: 'app-filter-list',
    templateUrl: './filter-list.component.html',
    styleUrls: ['./filter-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FilterListComponent implements OnInit, OnDestroy {

  loadingData: boolean;
  errorLoadingData: boolean;

  sendData: boolean;
  errorSendData: boolean;

  modalSubscription: Subscription;

  faCogIcon = faCog;

  filterForm: FormGroup;

  items: any[] = [];

  selectedPatients: any[] = [];

  selectedControls: any[] = [];

  selectedConsParent: any[] = [];

  itemsPerPage = 5;
  currentPage = 0;
  totalItems: number = 0;
  totalPages: number = 1;

  constructor(private messageService: MessageService, private adminService: AdminUsersService,
    private fb: FormBuilder, private userPreferences: UserPreferencesService) { }

  ngOnInit() {
    this.itemsPerPage = this.userPreferences.getItemsPerPage();
    this.initForm();
  }

  ngOnDestroy() {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
  }

  private initForm() {

    this.filterForm = this.fb.group(
      {
        title: [""],
        genoma: [37],
        patients: [1],
        cb2depth1: [7],
        cb2vardepth2: [0.9],
        cb2depth2: [20],
        cb4vardepth1: [0.3],
        cb4vardepth2: [0.7],
        cb4depth1: [20],
        cb5vardepth1: [0.2],
        cb5vardepth2: [0.9],
        cb5depth1: [7],
        cb1: [false],
        cb2: [false],
        cb3: [false],
        cb4: [false],
        cb5: [false],
        cb6: [false],
        cb7: [false],
        cb8: [false],
        cb9: [false],
        cb10: [false],
        cb11: [false],

      }
    );

    this.filterForm.enable();

    this.getFilter(0);
  }



  private notifyUpdateSuccess() {
    this.messageService.correctOperation();
  }

  AddFilter() {

    this.sendData = true;
    this.errorSendData = false;

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    var newfilter =
    {
      title: this.filterForm.get('title').value,
      controls: this.selectedControls,
      patients: this.selectedPatients,
      parents: this.selectedConsParent,
      filters: [
        { name: "var-depth-0", checked: this.filterForm.get('cb1').value, priority: 5 },
        {
          name: "high-var-depth-control", checked: this.filterForm.get('cb2').value, priority: 6,
          depth_1: this.threshold('cb2depth1'),
          var_depth_2: this.threshold('cb2vardepth2'),
          depth_2: this.threshold('cb2depth2')
        },
        { name: "blacklist-filter", checked: this.filterForm.get('cb3').value, priority: 1 },
        {
          name: "heterozigote-simple", checked: this.filterForm.get('cb4').value, priority: 7,
          var_depth_1: this.threshold('cb4vardepth1'),
          var_depth_2: this.threshold('cb4vardepth2'),
          depth_1: this.threshold('cb4depth1')
        },
        {
          name: "heterozigote-comp", checked: this.filterForm.get('cb5').value, priority: 8,
          var_depth_1: this.threshold('cb5vardepth1'),
          var_depth_2: this.threshold('cb5vardepth2'),
          depth_1: this.threshold('cb5depth1')
        },
        { name: "consanguineous-hypotesis", checked: this.filterForm.get('cb6').value, priority: 2 },
        // { name: "genecards", checked: this.filterForm.get('cb7').value, priority: 9 },
        //{ name: "mousemine", checked: this.filterForm.get('cb8').value, priority: 10 },
        { name: "prime-utr-variant", checked: this.filterForm.get('cb9').value, priority: 3 },
        { name: "synonymous-variant", checked: this.filterForm.get('cb10').value, priority: 4 },
        { name: "whitelist-filter", checked: this.filterForm.get('cb11').value, priority: 11 }
      ]
    };

    console.log("newfilter", newfilter)


    this.modalSubscription = this.adminService.saveFilter(newfilter).subscribe((resp: any) => {
      this.notifyUpdateSuccess();
      this.sendData = false;
    },
      error => {
        this.sendData = false;
        this.errorSendData = true;
        this.messageService.wrongOperation(error.error);
      });

  }

  onChangeConsParent(e: any, id: any) {
    console.log("onChangeConsParent", e.target.checked);
    console.log("onChangeConsParent", id);

    if (e.target.checked == true) {
      this.selectedConsParent.push(id);
    }
    else {
      this.selectedConsParent.splice(this.selectedConsParent.findIndex(element => element == id), 1);
    }

  }

  onChangeControl(e: any, id: any) {
    if (e.target.checked == true) {
      this.selectedControls.push(id);
    }
    else {
      this.selectedControls.splice(this.selectedControls.findIndex(element => element == id), 1);
    }
  }

  onChangePatient(e: any, id: any) {
    if (e.target.checked == true) {
      this.selectedPatients.push(id);
    }
    else {
      this.selectedPatients.splice(this.selectedPatients.findIndex(element => element == id), 1);
    }
  }

  onContainsConsParent(id: any): boolean {
    return this.selectedConsParent.findIndex(element => element == id) != -1;

  }

  onContainsControl(id: any): boolean {
    return this.selectedControls.findIndex(element => element == id) != -1;
  }

  onContainsPatient(id: any): boolean {
    return this.selectedPatients.findIndex(element => element == id) != -1;
  }

  changeFilterSearch() {

    this.selectedPatients = [];

    this.selectedControls = [];

    this.selectedConsParent = [];

    this.getFilter(0);
  }

  private getFilter(page: number) {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    this.loadingData = true;
    this.errorLoadingData = false;

    this.modalSubscription = this.adminService.getFilterPatient(this.filterForm.get('genoma').value, this.filterForm.get('patients').value === '2', "", "", null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, patients: Patient[] }) => {
          this.items = response.patients.slice();
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingData = false;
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
          this.loadingData = false;
          this.errorLoadingData = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      );
  }

  pageChanged(page) {

    this.getFilter(page)
  }
  
  Disabled(): boolean
  {
    return this.sendData || this.loadingData || this.filterForm.get('title').value == null || this.filterForm.get('title').value.trim() == ""
      || this.invalidThresholds().length > 0;
  }

  /** Umbral como número (con coma o punto); null si no es válido. */
  private threshold(control: string): number | null {
    const kind = Object.values(FILTER_THRESHOLDS).flat().find(([name]) => name === control)[1];
    return parseThreshold(this.filterForm.get(control).value, kind);
  }

  /** Controles con un umbral no válido en los filtros marcados (los de filtros sin marcar el back los ignora). */
  invalidThresholds(): string[] {
    return Object.entries(FILTER_THRESHOLDS)
      .filter(([checkbox]) => this.filterForm.get(checkbox).value)
      .flatMap(([, controls]) => controls)
      .filter(([control]) => this.threshold(control) === null)
      .map(([control]) => control);
  }

  isThresholdInvalid(control: string): boolean {
    return this.invalidThresholds().includes(control);
  }
}
