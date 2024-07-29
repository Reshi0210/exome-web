import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  message = new Subject<string>();

  constructor(private http: HttpClient, private jwtDecoder: JwtHelperService) {
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(environment.urls.login, {
      email: username,
      password: password
    }).pipe(
      tap((data: any) => {
        const userData = this.jwtDecoder.decodeToken(data.token);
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

  isAuthenticated(): boolean {
    return localStorage.getItem('usertoken') !== undefined && localStorage.getItem('usertoken') !== null;
  }

  isHavePermission(needPermission: string): boolean {

    var exist_token = localStorage.getItem('usertoken') !== undefined && localStorage.getItem('usertoken') !== null

    if(!exist_token)
    return false;

    const userData = this.jwtDecoder.decodeToken(localStorage.getItem('usertoken'));
    var userPermisos:string[] = userData.roles;
    if(userPermisos !== undefined && userPermisos !== null)
    {
        var foundPermiso: boolean = false;
        if(userPermisos != null && userPermisos.length > 0)
        {
          userPermisos.forEach((permiso =>
              {
                 if (permiso === needPermission)
                 {
                     foundPermiso = true;
                 }
              })); 
        }
        return foundPermiso;
    }
    return false;
  }

  logout() {
        localStorage.removeItem('usertoken');
  }
}
