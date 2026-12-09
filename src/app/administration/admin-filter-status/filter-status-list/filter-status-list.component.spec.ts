import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { API } from 'src/app/services/api-urls';
import { FILTER_POLL_MS, FilterStatusListComponent } from './filter-status-list.component';

describe('FilterStatusListComponent', () => {
  let component: FilterStatusListComponent;
  let fixture: ComponentFixture<FilterStatusListComponent>;
  let http: HttpTestingController;

  const isList = (r: { url: string, method: string }) => r.method === 'GET' && r.url === API.filterExomes;
  /** Estados del filtrado: 1 espera, 2 procesando, 3 error, 4 terminado. */
  const flushList = (...statuses: number[]) =>
    http.expectOne(isList).flush({ total: statuses.length, filterexome: statuses.map((status, i) => ({ id: i + 1, name: `f${i}`, status, params: '[]' })) });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ FilterStatusListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterStatusListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  it('should create', () => {
    fixture.detectChanges();
    flushList();
    expect(component).toBeTruthy();
  });

  it('con filtros en espera o procesándose, refresca el listado hasta que terminan', fakeAsync(() => {
    fixture.detectChanges();
    flushList(4, 1);

    tick(FILTER_POLL_MS);
    expect(component.loadingFilterExome).toBeFalse();
    flushList(4, 2);

    tick(FILTER_POLL_MS);
    flushList(4, 4);

    tick(FILTER_POLL_MS * 3);
    http.expectNone(isList);
  }));

  it('con filtros terminados o en error no refresca', fakeAsync(() => {
    fixture.detectChanges();
    flushList(3, 4);
    tick(FILTER_POLL_MS * 3);
    http.expectNone(isList);
  }));

  it('al salir de la pantalla deja de refrescar', fakeAsync(() => {
    fixture.detectChanges();
    flushList(2);
    fixture.destroy();
    tick(FILTER_POLL_MS * 3);
    http.expectNone(isList);
  }));
});
