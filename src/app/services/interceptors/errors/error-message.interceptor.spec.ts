import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { httpInterceptorProviders } from '../interceptors.barrel';
import { LoginService } from '../../login.service';
import { CONNECTION_MESSAGE, FORBIDDEN_MESSAGE } from './error-message.interceptor';

describe('ErrorMessageInterceptor (con AuthorizationInterceptorService)', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: { url: string; navigate: jasmine.Spy };
  let loginService: jasmine.SpyObj<LoginService>;

  beforeEach(() => {
    router = { url: '/app/admin/keywords', navigate: jasmine.createSpy('navigate') };
    loginService = jasmine.createSpyObj('LoginService', ['logout']);
    TestBed.configureTestingModule({
    imports: [],
    providers: [
        httpInterceptorProviders,
        { provide: Router, useValue: router },
        { provide: LoginService, useValue: loginService },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
});
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  /** Lanza un GET, responde con el error dado y devuelve el HttpErrorResponse que recibe la pantalla. */
  async function errorFor(body: any, status: number, statusText = 'Error', blob = false): Promise<HttpErrorResponse> {
    const result = new Promise<HttpErrorResponse>(resolve =>
      (blob ? http.get('/x', { responseType: 'blob' }) : http.get('/x'))
        .subscribe({ error: e => resolve(e) }));
    backend.expectOne('/x').flush(body, { status, statusText });
    return result;
  }

  it('texto plano: se deja tal cual (p. ej. login)', async () => {
    const e = await errorFor('Contraseña incorrecta', 401, 'Unauthorized');
    expect(e.error).toBe('Contraseña incorrecta');
    expect(e.status).toBe(401);
  });

  it('JSON con message: se usa message', async () => {
    const e = await errorFor({ status: 'NOT_FOUND', message: 'El usuario no existe', code: 404 }, 404);
    expect(e.error).toBe('El usuario no existe');
  });

  it('JSON de error de Spring: se usa error', async () => {
    const e = await errorFor({ timestamp: 'x', status: 500, error: 'Internal Server Error', path: '/api/x' }, 500);
    expect(e.error).toBe('Internal Server Error');
  });

  it('403: aviso de permisos', async () => {
    const e = await errorFor({ status: 403, error: 'Forbidden', path: '/admin/getRoles' }, 403, 'Forbidden');
    expect(e.error).toBe(FORBIDDEN_MESSAGE);
    expect(e.status).toBe(403);
  });

  it('descarga (Blob) con error en texto: se lee el texto', async () => {
    const e = await errorFor(new Blob(['Fichero no encontrado'], { type: 'text/plain' }), 500, 'Error', true);
    expect(e.error).toBe('Fichero no encontrado');
  });

  it('descarga (Blob) con error en JSON: se usa message', async () => {
    const blob = new Blob([JSON.stringify({ message: 'No existe el filtro' })], { type: 'application/json' });
    const e = await errorFor(blob, 404, 'Not Found', true);
    expect(e.error).toBe('No existe el filtro');
  });

  it('sin conexión: aviso de conexión', async () => {
    const result = new Promise<HttpErrorResponse>(resolve => http.get('/x').subscribe({ error: e => resolve(e) }));
    backend.expectOne('/x').error(new ProgressEvent('error'), { status: 0 });
    expect((await result).error).toBe(CONNECTION_MESSAGE);
  });

  it('cuerpo vacío: código de estado', async () => {
    const e = await errorFor('', 500, 'Internal Server Error');
    expect(e.error).toBe('Error 500 Internal Server Error');
  });

  it('401 fuera del login: cierra la sesión y lleva al login con redirect', async () => {
    await errorFor('Token invalido', 401, 'Unauthorized');
    expect(loginService.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { redirect: '/app/admin/keywords' } });
  });
});
