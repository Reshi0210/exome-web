import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { API } from 'src/app/services/api-urls';
import { FilterListComponent, parseThreshold } from './filter-list.component';

describe('parseThreshold', () => {
  it('Depth: solo enteros >= 0', () => {
    expect(parseThreshold('20', 'int')).toBe(20);
    expect(parseThreshold(7, 'int')).toBe(7);
    expect(parseThreshold(' 7 ', 'int')).toBe(7);
    expect(parseThreshold('7.9', 'int')).toBeNull();
    expect(parseThreshold('-1', 'int')).toBeNull();
    expect(parseThreshold('', 'int')).toBeNull();
    expect(parseThreshold('abc', 'int')).toBeNull();
  });

  it('Var/Depth: decimal entre 0 y 1, con punto o coma', () => {
    expect(parseThreshold('0.3', 'ratio')).toBe(0.3);
    expect(parseThreshold('0,3', 'ratio')).toBe(0.3);
    expect(parseThreshold(0.9, 'ratio')).toBe(0.9);
    expect(parseThreshold('1', 'ratio')).toBe(1);
    expect(parseThreshold('.5', 'ratio')).toBe(0.5);
    expect(parseThreshold('30', 'ratio')).toBeNull();
    expect(parseThreshold('0,3,4', 'ratio')).toBeNull();
    expect(parseThreshold('', 'ratio')).toBeNull();
  });
});

describe('FilterListComponent', () => {
  let component: FilterListComponent;
  let fixture: ComponentFixture<FilterListComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ FilterListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterListComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.match(r => r.url === API.patients).forEach(r => r.flush({ total: 0, patients: [] }));
  });

  const set = (values: { [control: string]: any }) => component.filterForm.patchValue(values);

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('un umbral mal escrito en un filtro SIN marcar no bloquea el envío', () => {
    set({ title: 'prueba', cb4: false, cb4vardepth1: 'abc' });
    expect(component.invalidThresholds()).toEqual([]);
    expect(component.Disabled()).toBeFalse();
  });

  it('un umbral mal escrito en un filtro marcado bloquea el envío y se marca', () => {
    set({ title: 'prueba', cb4: true, cb4vardepth1: 'abc', cb4depth1: '7.5' });
    expect(component.invalidThresholds()).toEqual(['cb4vardepth1', 'cb4depth1']);
    expect(component.isThresholdInvalid('cb4vardepth1')).toBeTrue();
    expect(component.isThresholdInvalid('cb4vardepth2')).toBeFalse();
    expect(component.Disabled()).toBeTrue();
  });

  it('envía los umbrales como números, convirtiendo la coma decimal', () => {
    set({ title: 'prueba', cb2: true, cb2depth1: '8', cb2vardepth2: '0,85', cb2depth2: 25,
          cb4: true, cb4vardepth1: '0,25', cb4vardepth2: '0.75', cb4depth1: '21' });

    component.AddFilter();

    const req = http.expectOne(r => r.method === 'POST' && r.url === API.filterExomes);
    const byName = (n: string) => req.request.body.filters.find((f: any) => f.name === n);
    expect(byName('high-var-depth-control')).toEqual(jasmine.objectContaining({ checked: true, depth_1: 8, var_depth_2: 0.85, depth_2: 25 }));
    expect(byName('heterozigote-simple')).toEqual(jasmine.objectContaining({ checked: true, var_depth_1: 0.25, var_depth_2: 0.75, depth_1: 21 }));
    expect(byName('heterozigote-comp')).toEqual(jasmine.objectContaining({ checked: false, var_depth_1: 0.2, var_depth_2: 0.9, depth_1: 7 }));
    req.request.body.filters.forEach((f: any) => expect(Number.isInteger(f.priority)).toBeTrue());
  });

  it('con los valores por defecto del formulario no hay umbrales inválidos', () => {
    set({ cb2: true, cb4: true, cb5: true });
    expect(component.invalidThresholds()).toEqual([]);
  });
});
