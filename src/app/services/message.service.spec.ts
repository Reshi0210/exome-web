import { TestBed } from '@angular/core/testing';

import { MAX_TOASTS, MessageService } from './message.service';

describe('MessageService', () => {
  let service: MessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('correctOperation muestra el aviso de éxito', () => {
    service.correctOperation();
    expect(service.toasts.length).toBe(1);
    expect(service.toasts[0].success).toBeTrue();
    expect(service.toasts[0].message).toBe('La operación fue realizada correctamente.');
  });

  it('wrongOperation muestra el error recibido', () => {
    service.wrongOperation('El usuario no existe');
    expect(service.toasts[0]).toEqual(jasmine.objectContaining({ success: false, message: 'El usuario no existe' }));
  });

  it('wrongOperation con algo que no es texto muestra un error genérico (nunca [object Object])', () => {
    service.wrongOperation({ error: 'Forbidden' });
    service.wrongOperation(null);
    expect(service.toasts.map(t => t.message)).toEqual(['Se ha producido un error.', 'Se ha producido un error.']);
  });

  it('generalMessage respeta el tipo y el texto', () => {
    service.generalMessage(true, 'Hecho');
    service.generalMessage(false, 'Fallo');
    expect(service.toasts.map(t => [t.success, t.message])).toEqual([[true, 'Hecho'], [false, 'Fallo']]);
  });

  it(`muestra como máximo ${MAX_TOASTS} avisos y quita los más antiguos`, () => {
    for (let i = 1; i <= MAX_TOASTS + 2; i++) {
      service.generalMessage(true, 'm' + i);
    }
    expect(service.toasts.map(t => t.message)).toEqual(['m3', 'm4', 'm5', 'm6']);
  });

  it('remove quita solo ese aviso', () => {
    service.generalMessage(true, 'a');
    service.generalMessage(true, 'b');
    service.remove(service.toasts[0]);
    expect(service.toasts.map(t => t.message)).toEqual(['b']);
  });
});
