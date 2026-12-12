import {Component, EventEmitter, Input, Output, ChangeDetectionStrategy} from '@angular/core';
import { faImage, faTimes } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'app-load-image',
    templateUrl: './load-image.component.html',
    styleUrls: ['./load-image.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LoadImageComponent {
  @Output() selectedFile = new EventEmitter<File>();

  @Input() loadTooltip;
  @Input() clearTooltip;

  faPictureIcon = faImage;
  faCloseIcon = faTimes;

  constructor(){}

  onFileChanged(event) {

    if (event.target.files[0])
    {
      const reader = new FileReader();
      reader.onloadend = (e: Event) => {
        // this.selectedFile.emit(reader.result.split(',')[1]);
      };  

      reader.readAsDataURL(event.target.files[0]);  
    }
  }
  remove()
  {
    this.selectedFile.emit(null);
  }

}
