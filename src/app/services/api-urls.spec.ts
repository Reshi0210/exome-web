import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { environment } from 'src/environments/environment';
import { API } from './api-urls';
import { AdminUsersService } from './admin-users.service';
import { RegisterService } from './register.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

const base = environment.apiUrl;

describe('API (rutas del back)', () => {

  it('ninguna ruta termina en "/" (Spring 6+ responde 500)', () => {
    const urls = Object.values(API).map(v => typeof v === 'function' ? v(1) : v);
    urls.forEach(url => expect(url).not.toMatch(/\/$/, url));
  });

  it('coinciden con el contrato de FRONTEND_INTEGRACION.md', () => {
    expect(API.login).toBe(`${base}/main/login`);
    expect(API.user(7)).toBe(`${base}/main/getUser/7`);
    expect(API.filterUsers).toBe(`${base}/admin/getFilterUsers`);
    expect(API.roles).toBe(`${base}/admin/getRoles`);
    expect(API.blackList(3)).toBe(`${base}/api/black_list/3`);
    expect(API.whiteLists).toBe(`${base}/api/white_list`);
    expect(API.keyword(9)).toBe(`${base}/api/keywords/9`);
    expect(API.preUpdateExome(37)).toBe(`${base}/api/upload_exome/preupdate/37`);
    expect(API.downloadExome(5)).toBe(`${base}/api/upload_exome/download/5`);
    expect(API.downloadFilterExome(5)).toBe(`${base}/api/filter_exome/download/5`);
    expect(API.patients).toBe(`${base}/api/patient`);
    expect(API.activate).toBe(`${base}/register/activate`);
    expect(API.passwordReset).toBe(`${base}/register/reset`);
  });

  it('el entorno de desarrollo apunta al back local', () => {
    expect(environment.apiUrl).toBe('http://localhost:9090');
  });
});

describe('Servicios: llaman a las rutas correctas', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [], providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('AdminUsersService: GET y DELETE por id sin barra final', () => {
    const admin = TestBed.inject(AdminUsersService);

    admin.getKeyword('9').subscribe();
    expect(http.expectOne({ method: 'GET', url: `${base}/api/keywords/9` })).toBeTruthy();

    admin.deleteBlackList('3').subscribe();
    expect(http.expectOne({ method: 'DELETE', url: `${base}/api/black_list/3` })).toBeTruthy();

    admin.getUser('7').subscribe();
    expect(http.expectOne({ method: 'GET', url: `${base}/main/getUser/7` })).toBeTruthy();

    admin.downloadExome('5').subscribe();
    expect(http.expectOne({ method: 'GET', url: `${base}/api/upload_exome/download/5` })).toBeTruthy();
  });

  it('RegisterService: activar manda el token en la query y sin cuerpo', () => {
    TestBed.inject(RegisterService).ActivateUser('abc-123').subscribe();

    const req = http.expectOne(r => r.url === `${base}/register/activate`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.get('token')).toBe('abc-123');
    expect(req.request.body).toBeNull();
  });
});
