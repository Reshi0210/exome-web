import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { LoginService } from './login.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

/** JWT sin firma válida (el front no la comprueba) con el payload dado. */
function makeToken(payload: object): string {
  const b64url = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64url('{"alg":"HS256"}')}.${b64url(JSON.stringify(payload))}.firma`;
}

const nowSec = () => Math.floor(Date.now() / 1000);

describe('LoginService: sesión', () => {
  let service: LoginService;

  beforeEach(() => {
    localStorage.removeItem('usertoken');
    TestBed.configureTestingModule({ imports: [], providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()] });
    service = TestBed.inject(LoginService);
  });

  afterEach(() => localStorage.removeItem('usertoken'));

  it('sin token no hay sesión', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isHavePermission('ROLE_ADMIN')).toBeFalse();
  });

  it('token vigente: hay sesión y se leen los roles', () => {
    localStorage.setItem('usertoken', makeToken({ subject: 'a@b.c', roles: ['ROLE_ADMIN'], exp: nowSec() + 3600 }));

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isHavePermission('ROLE_ADMIN')).toBeTrue();
    expect(service.isHavePermission('ROLE_USER')).toBeFalse();
  });

  it('token caducado: no hay sesión y se borra', () => {
    localStorage.setItem('usertoken', makeToken({ roles: ['ROLE_ADMIN'], exp: nowSec() - 1 }));

    expect(service.isHavePermission('ROLE_ADMIN')).toBeFalse();
    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('usertoken')).toBeNull();
  });

  it('token manipulado: no hay sesión, se borra y no lanza error', () => {
    localStorage.setItem('usertoken', 'basura');

    expect(() => service.isHavePermission('ROLE_ADMIN')).not.toThrow();
    expect(service.isHavePermission('ROLE_ADMIN')).toBeFalse();
    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('usertoken')).toBeNull();
  });

  it('isHavePermission no borra el token (se llama desde las plantillas)', () => {
    localStorage.setItem('usertoken', makeToken({ roles: [], exp: nowSec() - 1 }));
    service.isHavePermission('ROLE_ADMIN');
    expect(localStorage.getItem('usertoken')).not.toBeNull();
  });

  it('token sin roles: hay sesión pero ningún permiso', () => {
    localStorage.setItem('usertoken', makeToken({ subject: 'a@b.c', exp: nowSec() + 3600 }));

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isHavePermission('ROLE_USER')).toBeFalse();
  });
});
