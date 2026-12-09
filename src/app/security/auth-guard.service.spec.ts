import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { LoginService } from '../services/login.service';
import { AuthGuard } from './auth-guard.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let loginService: jasmine.SpyObj<LoginService>;
  let router: jasmine.SpyObj<Router>;

  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/app/admin/keywords?page=2' } as RouterStateSnapshot;

  beforeEach(() => {
    loginService = jasmine.createSpyObj('LoginService', ['isAuthenticated']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        { provide: LoginService, useValue: loginService },
        { provide: Router, useValue: router },
      ]
    });
    guard = TestBed.inject(AuthGuard);
  });

  it('deja pasar si hay sesión', () => {
    loginService.isAuthenticated.and.returnValue(true);

    expect(guard.canActivate(route, state)).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('también comprueba la sesión al cambiar de pantalla dentro de /app', () => {
    loginService.isAuthenticated.and.returnValue(false);

    expect(guard.canActivateChild(route, state)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['login'], {
      queryParams: { redirect: '/app/admin/keywords?page=2' }
    });
  });

  it('sin sesión lleva al login con la URL pedida en redirect', () => {
    loginService.isAuthenticated.and.returnValue(false);

    expect(guard.canActivate(route, state)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['login'], {
      queryParams: { redirect: '/app/admin/keywords?page=2' }
    });
  });
});
