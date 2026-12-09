import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginService } from '../services/login.service';


/**
 * Protege /app: sin sesión válida (token ausente, manipulado o caducado) lleva al login
 * con la URL pedida en `redirect`. canActivateChild hace que también se compruebe al
 * pasar de una pantalla a otra dentro de /app, no solo al entrar.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {

  constructor(private loginService: LoginService, private router: Router) {
  }

  canActivate(route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> |
    Promise<boolean> | boolean {
    return this.check(state);
  }

  canActivateChild(childRoute: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    return this.check(state);
  }

  private check(state: RouterStateSnapshot): boolean {
    if (this.loginService.isAuthenticated()) {
      return true;
    }
    this.router.navigate(['login'], {
      queryParams: {
        redirect: state.url
      }
    });
    return false;
  }
}
