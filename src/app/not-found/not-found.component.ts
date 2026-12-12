import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'app-not-found',
    templateUrl: './not-found.component.html',
    styleUrls: ['./not-found.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NotFoundComponent implements OnInit {
  faExclamationIcon = faExclamationTriangle;

  constructor(private router: Router) { }

  ngOnInit() {
  }

  goHome(): void {
    this.router.navigate(['app', 'dashboard']);
  }
}
