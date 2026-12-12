import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription, forkJoin } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { faFileDownload, faArrowRight, faFilter, faEraser } from '@fortawesome/free-solid-svg-icons';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-dashboard',
    templateUrl: './graphic.component.html',
    styleUrls: ['./graphic.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class GraphicComponent implements OnInit, OnDestroy {

  downloadIcon = faFileDownload;
  faArrowRightIcon = faArrowRight;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;

  language: string;
  subscriptions: Subscription[] = [];
  loadingListData: boolean;
  errorLoadingListData: boolean;
  error: HttpErrorResponse;

  fechaIni: any;
  fechaFin: any;

  constructor(private adminService: AdminUsersService, private datePipe: DatePipe) {
  }

  ngOnInit() {
    this.initDateFilter();

  }

  ngOnDestroy() {

  }
  

  BuildDate(currentDate: Date, end: boolean): Date {
    if (!currentDate || currentDate.toString() == "")
      return null;
    else {
      var newDate = new Date(currentDate);

      newDate.setDate(newDate.getDate() + 1);
      if (!end)
        newDate.setHours(0, 0, 0, 0);
      else
        newDate.setHours(23, 59, 59, 0);

      return newDate;
    }
  }

  FilterAction(actionId: string) {
    switch (actionId) {
      case 'filter':
        this.fechaIni = null;
        break;
      case 'clean':
        this.fechaIni = null;
        this.fechaFin = null;
        break;
    }
  }

  private initDateFilter() {

    const beginDate = new Date();

    beginDate.setMonth(beginDate.getMonth() + 1);
    beginDate.setDate(beginDate.getDate() - 30);

    this.fechaIni = `${beginDate.getFullYear()}-${beginDate.getMonth() < 10 ? '0' + beginDate.getMonth() : beginDate.getMonth()}-${beginDate.getDate() < 10 ? '0' + beginDate.getDate() : beginDate.getDate()}`;
    
    const currentDate = new Date();

    this.fechaFin = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1 < 10 ? '0' + (currentDate.getMonth() + 1) : (currentDate.getMonth() + 1)}-${currentDate.getDate() < 10 ? '0' + currentDate.getDate() : currentDate.getDate()}`;

  }
}
