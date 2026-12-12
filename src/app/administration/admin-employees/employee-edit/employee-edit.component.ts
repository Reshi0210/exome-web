import { Component, OnInit, Input, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription, forkJoin } from 'rxjs';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { MessageService } from 'src/app/services/message.service';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { User } from 'src/app/models/user.model';
import { HttpErrorResponse } from '@angular/common/http';
import { faCog, faImage } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'app-employee-edit',
    templateUrl: './employee-edit.component.html',
    styleUrls: ['./employee-edit.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EmployeeEditComponent implements OnInit, OnDestroy {

  faCogIcon = faCog;
  faPictureIcon = faImage;

  employeeForm: FormGroup;

  @Input() rolesRegistrados: any[];
  @Input() employeeId: string;

  loadingData: boolean;
  errorLoadingData: boolean;

  updateData: boolean;

  dataSubscription: Subscription;

  empleado: User = null;

  creating = false;

  currentRol: string = "";

  constructor(private fb: FormBuilder, private activeModal: NgbActiveModal,
    private messageService: MessageService, private adminService: AdminUsersService) { }

  ngOnInit() {
    this.initForm();
  }

  ngOnDestroy() {

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }

  private initForm() {

    this.employeeForm = this.fb.group(
      {
        id: [null],
        name: [null],
        email: [null],
        password: [null],
        checkRolsArray: this.fb.array([])
      }
    );

    this.employeeForm.enable();

    if (+this.employeeId > 0) {
      this.initDataFilter();
    }
    else {
      this.employeeId = "0";
      this.checkRolDefault();
    }
  }

  private initDataFilter() {
    this.loadingData = true;
    this.errorLoadingData = false;
    const sources = [
      this.adminService.getUser(this.employeeId)
    ]
    this.dataSubscription = forkJoin(sources)
      .subscribe(
        ([empleado]: [User]) => {
          this.empleado = empleado;

          if (this.employeeForm)
            this.initFormEmployee();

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

  onCheckboxRolesChange(e, name: string) {

    const checkRolsArray: FormArray = this.employeeForm.get('checkRolsArray') as FormArray;

    if (e.target.checked) {
      // Limpiando el chequeado antes
      let i: number = 0;
      checkRolsArray.controls.forEach((item: FormControl) => {
        checkRolsArray.removeAt(i);
        i++;
      });
      //Adicionando el nuevo
      checkRolsArray.push(new FormControl(e.target.value));

      this.currentRol = name;
    }
    else {
      // Limpiando el chequeado 
      let i: number = 0;
      checkRolsArray.controls.forEach((item: FormControl) => {
        checkRolsArray.removeAt(i);
        i++;
      });

      // let i: number = 0;
      // checkRolsArray.controls.forEach((item: FormControl) => {
      //   if (item.value == e.target.value) {
      //     checkRolsArray.removeAt(i);
      //     return;
      //   }
      //   i++;
      // });
    }
  }

  onCheckboxAcceptChange(e) {

    this.creating = e.target.checked;
  }

  buildCheckRoles(): any[] {
    var rolsIds: any[] = [];

    const checkRolsArray: FormArray = this.employeeForm.get('checkRolsArray') as FormArray;
    checkRolsArray.controls.forEach((item: FormControl) => {
      rolsIds.push({ id: +item.value });
    });

    return rolsIds;
  }

  get disabled(): boolean {
    return false; //!this.selectedLaboratory;
  }

  IsRolChecked(id: number): boolean {

    const checkRolsArray: FormArray = this.employeeForm.get('checkRolsArray') as FormArray;

    var found: boolean = false;
    checkRolsArray.controls.forEach((item: FormControl) => {
      if (+item.value == id) {
        found = true;
      }
    });

    return found;
  }

  okUpdate() {

    this.updateData = true;

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    var rolsIds = this.buildCheckRoles();

    this.empleado =
    {
      id: this.employeeForm.get('id').value,
      name: this.employeeForm.get('name').value,
      email: this.employeeForm.get('email').value,
      password: this.employeeForm.get('password').value,
      roles: rolsIds
    };

    //actualizar
    this.dataSubscription = this.adminService.updateUser(this.empleado)
      .subscribe(
        (data: any) => {
          this.empleado.id = data.id;
          this.updateData = false;
          this.activeModal.close({ confirmed: true });
        },
        (error: HttpErrorResponse) => {

          this.notifyUpdateError(error);

          this.creating = false;

          this.updateData = false;
        }
      )
  }

  cancelUpdate() {
    this.activeModal.close({ confirmed: false });
  }

  private initFormEmployee() {

    this.employeeForm.get('id').setValue(this.empleado.id);
    this.employeeForm.get('name').setValue(this.empleado.name);
    this.employeeForm.get('email').setValue(this.empleado.email);
    this.employeeForm.get('password').setValue(null);

    this.initCheckboxRolesChange();

  }

  initCheckboxRolesChange() {

    if (this.empleado && this.empleado.roles && this.empleado.roles.length > 0) {
      const checkRolsArray: FormArray = this.employeeForm.get('checkRolsArray') as FormArray;

      // this.empleado.roles.forEach((item: Role) => {
      //   checkRolsArray.push(new FormControl(item.id));
      // });

      //Solo poniendo el primer rol
      checkRolsArray.push(new FormControl(this.empleado.roles[0].id));

      this.currentRol = this.empleado.roles[0].name;
    }
  }


  private notifyUpdateError(error: any) {
    console.log(error.error)
    this.messageService.wrongOperation(error.error);
  }

  checkRolDefault() {

    const checkRolsArray: FormArray = this.employeeForm.get('checkRolsArray') as FormArray;

    //Solo poniendo el primer rol
    checkRolsArray.push(new FormControl(this.rolesRegistrados[0].id));

    this.currentRol = this.rolesRegistrados[0].name;
  }

}
