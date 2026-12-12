import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { faCog, faImage } from '@fortawesome/free-solid-svg-icons';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, forkJoin } from 'rxjs';
import { WhiteList } from 'src/app/models/whitelist.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';

@Component({
    selector: 'app-white-list-edit',
    templateUrl: './white-list-edit.component.html',
    styleUrls: ['./white-list-edit.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WhiteListEditComponent implements OnInit, OnDestroy {

  faCogIcon = faCog;
  faPictureIcon = faImage;

  whiteListForm: FormGroup;

  @Input() whiteListId: string;

  loadingData: boolean;
  errorLoadingData: boolean;

  updateData: boolean;

  dataSubscription: Subscription;

  whiteList: WhiteList = null;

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

    this.whiteListForm = this.fb.group(
      {
        id: [null],
        geneNumber: [null],
        geneName: [null]
      }
    );

    this.whiteListForm.enable();

    if (+this.whiteListId > 0) {
      this.initDataFilter();
    }
    else {
      this.whiteListId = "0";
    }
  }

  private initDataFilter() {
    this.loadingData = true;
    this.errorLoadingData = false;
    const sources = [
      this.adminService.getWhiteList(this.whiteListId)
    ]
    this.dataSubscription = forkJoin(sources)
      .subscribe(
        ([whiteList]: [WhiteList]) => {
          this.whiteList = whiteList;

          if (this.whiteListForm)
            this.initFormWhiteList();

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

    this.whiteList =
    {
      id: this.whiteListForm.get('id').value,
      geneNumber: this.whiteListForm.get('geneNumber').value,
      geneName: this.whiteListForm.get('geneName').value,
    };

    //actualizar
    this.dataSubscription = this.adminService.updateWhiteList(this.whiteList)
      .subscribe(
        (data: any) => {
          this.whiteList.id = data.id;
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

  private initFormWhiteList() {

    this.whiteListForm.get('id').setValue(this.whiteList.id);
    this.whiteListForm.get('geneNumber').setValue(this.whiteList.geneNumber);
    this.whiteListForm.get('geneName').setValue(this.whiteList.geneName);

  }


  private notifyUpdateError(error: any) {
    console.log(error.error)
    this.messageService.wrongOperation(error.error);
  }

}

