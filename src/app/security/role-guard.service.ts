import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';

import { LoginService } from '../services/login.service';
import { MessageService } from '../services/message.service';
import { FORBIDDEN_MESSAGE } from '../services/interceptors/errors/error-message.interceptor';

/**
 * Exige el rol de `data.role` en la ruta (p. ej. ROLE_ADMIN para Users, cuyas llamadas
 * van a /admin/** y el back responde 403 a un ROLE_USER). Sin el rol: aviso y al dashboard.
 * La sesión ya la comprueba AuthGuard en /app.
 */
@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private loginService: LoginService, private messageService: MessageService, private router: Router) {
  }

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const role: string | undefined = route.data['role'];
    if (!role || this.loginService.isHavePermission(role)) {
      return true;
    }
    this.messageService.generalMessage(false, FORBIDDEN_MESSAGE);
    return this.router.parseUrl('/app/dashboard');
  }
}
