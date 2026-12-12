import { Component, OnInit, Input, OnDestroy, ChangeDetectionStrategy } from '@angular/core';

import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';
import { debounceTime } from 'rxjs/operators';
import { Subject, Subscription, forkJoin, from } from 'rxjs';
import { MessageService } from 'src/app/services/message.service';

import { AdminUsersService } from 'src/app/services/admin-users.service';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from 'src/app/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { EmployeeEditComponent } from '../employee-edit/employee-edit.component';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';

@Component({
    selector: 'app-employee-list',
    templateUrl: './employee-list.component.html',
    styleUrls: ['./employee-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EmployeeListComponent implements OnInit, OnDestroy {


  loadingData: boolean;
  errorLoadingData: boolean;

  dataSubscription: Subscription;

  isCollapsed: boolean = false;

  faPlusSquareIcon = faPlusSquare;
  faPenSquareIcon = faPenSquare;
  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;
  faTimesIcon = faTimes;

  filterText = '';

  roles: any[];

  items: any[];

  loadingEmployees: boolean;
  errorLoadingEmployees: boolean;
  employeesSubscription: Subscription;

  selectionState: { [row: number]: boolean; };

  selectedIndex: number;
  selectedEmployee: any;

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

    if (this.employeesSubscription) {
      this.employeesSubscription.unsubscribe();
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
    this.loadingData = true;
    this.errorLoadingData = false;
    const sources = [
      this.adminService.getRegisteredRoles(),
    ]
    this.dataSubscription = forkJoin(sources)
      .subscribe(
        ([roles]: any[]) => {
          this.roles = roles;

          this.InitFilter();

          this.loadingData = false;
        },
        (error: HttpErrorResponse) => {
          this.loadingData = false;
          this.errorLoadingData = true;

          console.log("error: HttpErrorResponse")
          console.log(error)
          
          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        });

  }

  onSelect(index) {
    this.initSelectionStatus();
    this.selectionState[index] = true;
    this.selectedEmployee = this.items[index];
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

  private getFilterEmployees(page: number) {

    if (this.employeesSubscription) {
      this.employeesSubscription.unsubscribe();
    }
    
    this.loadingEmployees = true;
    this.errorLoadingEmployees = false;

    this.employeesSubscription = this.adminService.getFilterUsers(this.currentFilter.filterText, this.currentFilter.filterProperty, null, page, this.itemsPerPage)
      .subscribe(
        (response: { total: number, users: User[] }) => {
          this.items = response.users.slice();
          this.items = this.items.map(
            pkt => {

              let rol = "";

              //roles
              if (pkt.roles != null && pkt.roles.length > 0) {
                rol = pkt.roles[0].name;
              }

              return {
                ...pkt,
                rol: rol,
              };
            });
          this.totalItems = response.total;
          this.currentPage = page;
          this.loadingEmployees = false;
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
          this.loadingEmployees = false;
          this.errorLoadingEmployees = true;

          console.log("error: HttpErrorResponse")
          console.log(error)

          var message: string = "It was not possible to obtain the data.";
          this.messageService.generalMessage(false, message);
        }
      )
  }

  pageChanged(page) {

    this.getFilterEmployees(page)
  }

  AddEmployee() {

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }

    const modalRef = this.modalService.open(EmployeeEditComponent, { size: 'lg', centered: true });
    (<EmployeeEditComponent>modalRef.componentInstance).rolesRegistrados = this.roles;
    (<EmployeeEditComponent>modalRef.componentInstance).employeeId = "0";
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean } ) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterEmployees(this.currentPage);
        }
      }
    );
  }

  EditEmployee() {

    if(!this.selectedEmployee)
    {
      var message: string = "Select the user.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    
    const modalRef = this.modalService.open(EmployeeEditComponent, { size: 'lg', centered: true });
    (<EmployeeEditComponent>modalRef.componentInstance).rolesRegistrados = this.roles;
    (<EmployeeEditComponent>modalRef.componentInstance).employeeId = this.selectedEmployee.id;
    this.modalSubscription = from(modalRef.result).subscribe(
      (response: { confirmed: boolean }) =>
      {
        if (response.confirmed)
        {
          this.notifyUpdateSuccess();
          this.getFilterEmployees(this.currentPage);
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

    this.getFilterEmployees(0);
  }

  RemoveEmployee() {

    if(!this.selectedEmployee)
    {
      var message: string = "Select the user.";
      this.messageService.generalMessage(false, message);
      return;
    }

    if (this.employeesSubscription) {
      this.employeesSubscription.unsubscribe();
    }

    this.employeesSubscription = this.adminService.deleteUser(this.selectedEmployee.id)
      .subscribe(
        (response: { result: boolean }) => {
          if (response.result) {
            this.notifyUpdateSuccess();
            this.getFilterEmployees(this.currentPage);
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
