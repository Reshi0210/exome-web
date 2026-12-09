import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { LoginService } from '../services/login.service';
import { MessageService } from '../services/message.service';
import { FORBIDDEN_MESSAGE } from '../services/interceptors/errors/error-message.interceptor';
import { RoleGuard } from './role-guard.service';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let loginService: jasmine.SpyObj<LoginService>;
  let messages: MessageService;

  const routeWith = (data: object) => ({ data } as unknown as ActivatedRouteSnapshot);

  beforeEach(() => {
    loginService = jasmine.createSpyObj('LoginService', ['isHavePermission']);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: LoginService, useValue: loginService }],
    });
    guard = TestBed.inject(RoleGuard);
    messages = TestBed.inject(MessageService);
  });

  it('con el rol pedido deja pasar', () => {
    loginService.isHavePermission.and.returnValue(true);
    expect(guard.canActivate(routeWith({ role: 'ROLE_ADMIN' }))).toBeTrue();
    expect(loginService.isHavePermission).toHaveBeenCalledWith('ROLE_ADMIN');
  });

  it('sin el rol: aviso de permisos y al dashboard', () => {
    loginService.isHavePermission.and.returnValue(false);

    const result = guard.canActivate(routeWith({ role: 'ROLE_ADMIN' }));

    expect(result instanceof UrlTree).toBeTrue();
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/app/dashboard');
    expect(messages.toasts.map(t => [t.success, t.message])).toEqual([[false, FORBIDDEN_MESSAGE]]);
  });

  it('ruta sin rol exigido: deja pasar', () => {
    expect(guard.canActivate(routeWith({}))).toBeTrue();
    expect(loginService.isHavePermission).not.toHaveBeenCalled();
  });
});
