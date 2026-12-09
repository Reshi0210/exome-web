import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { API } from './api-urls';
import { decodeJwt } from './jwt';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  message = new Subject<string>();

  constructor(private http: HttpClient) {
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(API.login, {
      email: username,
      password: password
    }).pipe(
      tap((data: any) => {
        const userData = decodeJwt(data.token);
        this.setUsername(userData.subject);
        this.setToken(data.token);
      })
    );
  }

  private setToken(token: string) {
    localStorage.removeItem('usertoken');
    localStorage.setItem('usertoken', token);
  }

  private setUsername(username: string): void {
    localStorage.setItem('username', username);
  }

  /**
   * Hay sesión si el token guardado es un JWT legible y no ha caducado (`exp`, 24 h).
   * Si está caducado o manipulado, se borra.
   */
  isAuthenticated(): boolean {
    if (this.validPayload()) {
      return true;
    }
    this.logout();
    return false;
  }

  /** Sin efectos: se llama desde las plantillas en cada detección de cambios. */
  isHavePermission(needPermission: string): boolean {
    const roles = this.validPayload()?.roles;
    return Array.isArray(roles) && roles.includes(needPermission);
  }

  /** Payload del token guardado, o null si no hay, no se puede leer o ha caducado. */
  private validPayload(): any {
    let payload: any;
    try {
      payload = decodeJwt(localStorage.getItem('usertoken'));
    } catch {
      return null;
    }
    if (!payload) {
      return null;
    }
    // exp va en segundos (estándar JWT)
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return payload;
  }

  logout() {
        localStorage.removeItem('usertoken');
  }
}
