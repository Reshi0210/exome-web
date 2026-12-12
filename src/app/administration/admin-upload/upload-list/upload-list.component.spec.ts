import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { API } from 'src/app/services/api-urls';
import { MessageService } from 'src/app/services/message.service';
import { UPLOAD_MAX_BYTES, UPLOAD_POLL_MS, UploadListComponent } from './upload-list.component';

describe('UploadListComponent', () => {
  let component: UploadListComponent;
  let fixture: ComponentFixture<UploadListComponent>;
  let http: HttpTestingController;
  let messages: MessageService;

  const isList = (r: { url: string, method: string }) => r.method === 'GET' && r.url === API.uploadExomes;
  /** Responde a la petición del listado con estos estados (1 espera, 2 procesando, 3 terminado, 4 error). */
  const flushList = (...statuses: number[]) =>
    http.expectOne(isList).flush({ total: statuses.length, uploadexome: statuses.map((status, i) => ({ id: i + 1, name: `f${i}.xlsx`, status })) });

  /** Simula elegir un fichero en el input. */
  const choose = (file: File) => {
    const target = { files: [file], value: 'C:\\fakepath\\' + file.name };
    component.onFileExomeChanged({ target });
    return target;
  };

  const fileOf = (name: string, size = 10) => {
    const f = new File(['x'], name);
    Object.defineProperty(f, 'size', { value: size });
    return f;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ UploadListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    messages = TestBed.inject(MessageService);
  });

  it('should create', () => {
    fixture.detectChanges();
    flushList();
    expect(component).toBeTruthy();
  });

  describe('validación del fichero', () => {
    beforeEach(() => {
      fixture.detectChanges();
      flushList();
    });

    it('rechaza lo que no es .xlsx sin llamar al back', () => {
      choose(fileOf('datos.xls'));
      choose(fileOf('datos.csv'));
      http.expectNone(r => r.url.includes('/preupdate/'));
      expect(messages.toasts.map(t => t.message)).toEqual(['Solo se admiten ficheros .xlsx.', 'Solo se admiten ficheros .xlsx.']);
    });

    it('rechaza ficheros de más de 41 MB sin llamar al back', () => {
      choose(fileOf('grande.xlsx', UPLOAD_MAX_BYTES + 1));
      http.expectNone(r => r.url.includes('/preupdate/'));
      expect(messages.toasts[0].message).toBe('El fichero supera el tamaño máximo (41 MB).');
    });

    it('un .xlsx válido (también en mayúsculas) se envía con el genoma elegido', () => {
      component.genoma = '38';
      choose(fileOf('EXOMA.XLSX', UPLOAD_MAX_BYTES));
      const req = http.expectOne(API.preUpdateExome(38));
      expect(req.request.method).toBe('POST');
      expect((req.request.body as FormData).get('file')).toBeTruthy();
    });

    it('vacía el input para poder volver a elegir el mismo fichero', () => {
      const target = choose(fileOf('datos.xls'));
      expect(target.value).toBe('');
    });
  });

  describe('refresco automático del listado', () => {

    it('con subidas en espera o procesándose, vuelve a pedir el listado sin spinner', fakeAsync(() => {
      fixture.detectChanges();
      flushList(3, 2);

      tick(UPLOAD_POLL_MS - 1);
      expect(http.match(isList).length).withContext('no debe volver a pedir el listado').toBe(0);
      tick(1);
      expect(component.loadingExomeList).toBeFalse();
      flushList(3, 3);

      tick(UPLOAD_POLL_MS * 3);
      expect(http.match(isList).length).withContext('no debe volver a pedir el listado').toBe(0); // ya han terminado todas: deja de refrescar
    }));

    it('sin subidas pendientes no refresca', fakeAsync(() => {
      fixture.detectChanges();
      flushList(3, 4);
      tick(UPLOAD_POLL_MS * 3);
      expect(http.match(isList).length).withContext('no debe volver a pedir el listado').toBe(0);
    }));

    it('al salir de la pantalla deja de refrescar', fakeAsync(() => {
      fixture.detectChanges();
      flushList(1);
      fixture.destroy();
      tick(UPLOAD_POLL_MS * 3);
      expect(http.match(isList).length).withContext('no debe volver a pedir el listado').toBe(0);
      discardPeriodicTasks();
    }));

    it('si falla un refresco, no muestra aviso y para', fakeAsync(() => {
      fixture.detectChanges();
      flushList(2);
      tick(UPLOAD_POLL_MS);
      http.expectOne(isList).flush('caído', { status: 500, statusText: 'Error' });
      tick(UPLOAD_POLL_MS * 3);
      expect(http.match(isList).length).withContext('no debe volver a pedir el listado').toBe(0);
      expect(messages.toasts.length).toBe(0);
      expect(component.errorLoadingExomeList).toBeFalse();
    }));
  });

  it('descarga el exoma con su nombre, sin duplicar .xlsx', () => {
    fixture.detectChanges();
    flushList();
    const click = spyOn(HTMLAnchorElement.prototype, 'click');
    component.download(3, 'exoma.xlsx');
    http.expectOne(API.downloadExome(3)).flush(new Blob(['x']));
    expect((click.calls.mostRecent().object as HTMLAnchorElement).download).toBe('exoma.xlsx');
  });
});
