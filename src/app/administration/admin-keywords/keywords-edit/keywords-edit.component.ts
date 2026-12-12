import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { faCog, faImage } from '@fortawesome/free-solid-svg-icons';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, forkJoin } from 'rxjs';
import { Keyword } from 'src/app/models/keyword.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { MessageService } from 'src/app/services/message.service';

@Component({
    selector: 'app-keywords-edit',
    templateUrl: './keywords-edit.component.html',
    styleUrls: ['./keywords-edit.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class KeywordsEditComponent implements OnInit, OnDestroy {

  faCogIcon = faCog;
  faPictureIcon = faImage;

  keywordForm: FormGroup;

  @Input() keywordId: string;

  loadingData: boolean;
  errorLoadingData: boolean;

  updateData: boolean;

  dataSubscription: Subscription;

  keyword: Keyword = null;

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

    this.keywordForm = this.fb.group(
      {
        id: [null],
        keyword: [null]
      }
    );

    this.keywordForm.enable();

    if (+this.keywordId > 0) {
      this.initDataFilter();
    }
    else {
      this.keywordId = "0";
    }
  }

  private initDataFilter() {
    this.loadingData = true;
    this.errorLoadingData = false;
    const sources = [
      this.adminService.getKeyword(this.keywordId)
    ]
    this.dataSubscription = forkJoin(sources)
      .subscribe(
        ([keyword]: [Keyword]) => {
          this.keyword = keyword;

          if (this.keywordForm)
            this.initFormKeyword();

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

    this.keyword =
    {
      id: this.keywordForm.get('id').value,
      keyword: this.keywordForm.get('keyword').value
    };

    //actualizar
    this.dataSubscription = this.adminService.updateKeyword(this.keyword)
      .subscribe(
        (data: any) => {
          this.keyword.id = data.id;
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

  private initFormKeyword() {

    this.keywordForm.get('id').setValue(this.keyword.id);
    this.keywordForm.get('keyword').setValue(this.keyword.keyword);

  }


  private notifyUpdateError(error: any) {
    console.log(error.error)
    this.messageService.wrongOperation(error.error);
  }

}


