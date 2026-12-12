import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { faCog, faImage } from '@fortawesome/free-solid-svg-icons';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { forkJoin, Subscription } from 'rxjs';
import { BlackList } from 'src/app/models/blacklist.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';

@Component({
    selector: 'app-black-list-edit',
    templateUrl: './black-list-edit.component.html',
    styleUrls: ['./black-list-edit.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BlackListEditComponent implements OnInit, OnDestroy {

  faCogIcon = faCog;
  faPictureIcon = faImage;

  blackListForm: FormGroup;

  @Input() blackListId: string;

  loadingData: boolean;
  errorLoadingData: boolean;

  updateData: boolean;

  dataSubscription: Subscription;

  blackList: BlackList = null;

  creating = false;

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

    this.blackListForm = this.fb.group(
      {
        id: [null],
        geneNumber: [null],
        geneName: [null]
      }
    );

    this.blackListForm.enable();

    if (+this.blackListId > 0) {
      this.initDataFilter();
    }
    else {
      this.blackListId = "0";
    }
  }

  private initDataFilter() {
    this.loadingData = true;
    this.errorLoadingData = false;
    const sources = [
      this.adminService.getBlackList(this.blackListId)
    ]
    this.dataSubscription = forkJoin(sources)
      .subscribe(
        ([blackList]: [BlackList]) => {
          this.blackList = blackList;

          if (this.blackListForm)
            this.initFormBlackList();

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

  onCheckboxAcceptChange(e) {

    this.creating = e.target.checked;
  }

  get disabled(): boolean {
    return false; //!this.selectedLaboratory;
  }

  okUpdate() {

    this.updateData = true;

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    this.blackList =
    {
      id: this.blackListForm.get('id').value,
      geneNumber: this.blackListForm.get('geneNumber').value,
      geneName: this.blackListForm.get('geneName').value,
    };

    //actualizar
    this.dataSubscription = this.adminService.updateBlackList(this.blackList)
      .subscribe(
        (data: any) => {
          this.blackList.id = data.id;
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

  private initFormBlackList() {

    this.blackListForm.get('id').setValue(this.blackList.id);
    this.blackListForm.get('geneNumber').setValue(this.blackList.geneNumber);
    this.blackListForm.get('geneName').setValue(this.blackList.geneName);

  }


  private notifyUpdateError(error: any) {
    console.log(error.error)
    this.messageService.wrongOperation(error.error);
  }

}

