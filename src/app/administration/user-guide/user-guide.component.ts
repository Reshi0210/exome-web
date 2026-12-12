import { Component, OnInit } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'app-user-guide',
    templateUrl: './user-guide.component.html',
    styleUrls: ['./user-guide.component.css'],
    standalone: false
})
export class UserGuideComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;


}
