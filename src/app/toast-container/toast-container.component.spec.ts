import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbToastModule } from '@ng-bootstrap/ng-bootstrap';

import { MessageService } from '../services/message.service';
import { ToastContainerComponent } from './toast-container.component';

describe('ToastContainerComponent', () => {
  let fixture: ComponentFixture<ToastContainerComponent>;
  let messageService: MessageService;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgbToastModule],
      declarations: [ToastContainerComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastContainerComponent);
    messageService = TestBed.inject(MessageService);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  const toasts = () => Array.from(el.querySelectorAll('ngb-toast')) as HTMLElement[];

  it('pinta los avisos: verde el correcto y rojo el error', () => {
    messageService.correctOperation();
    messageService.wrongOperation('Contraseña incorrecta');
    fixture.detectChanges();

    const [ok, ko] = toasts();
    expect(toasts().length).toBe(2);
    expect(ok.classList).toContain('bg-success');
    expect(ok.textContent).toContain('La operación fue realizada correctamente.');
    expect(ko.classList).toContain('bg-danger');
    expect(ko.textContent).toContain('Contraseña incorrecta');
  });

  it('se cierra al hacer clic en el aviso', () => {
    messageService.generalMessage(true, 'Hecho');
    fixture.detectChanges();

    toasts()[0].click();
    fixture.detectChanges();

    expect(messageService.toasts.length).toBe(0);
    expect(toasts().length).toBe(0);
  });

  it('se cierra con el botón de cerrar', () => {
    messageService.generalMessage(false, 'Fallo');
    fixture.detectChanges();

    (el.querySelector('button.btn-close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(messageService.toasts.length).toBe(0);
  });

  it('no se cierra solo mientras el ratón está encima', () => {
    messageService.generalMessage(true, 'Hecho');
    fixture.detectChanges();
    const toastEl = toasts()[0];

    toastEl.dispatchEvent(new Event('mouseenter'));
    expect(fixture.componentInstance.hovered.size).toBe(1);

    toastEl.dispatchEvent(new Event('mouseleave'));
    expect(fixture.componentInstance.hovered.size).toBe(0);
  });
});
