import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { User } from '../models/user.model';
import { Observable } from 'rxjs';
import { UserDto } from '../models/user-dto';

@Injectable({
  providedIn: 'root'
})
export class RegisterService {

  constructor(private http: HttpClient) { }


  registerUser(user: UserDto): Observable<any>{
    return this.http.post(environment.urls.getRegisterUserUrl, user)}


    ActivateUser(token: string): Observable<any> { 
      const params = new HttpParams().set('token', token);
       return this.http.post(environment.urls.getActivaterUserUrl, null, { params });
    }


    requestChangePass(email: string): Observable<any> { 
      const params = new HttpParams().set('email', email);
       return this.http.post(environment.urls.getPassChangeRequestUrl, null, { params });
    }

    passReset(pass: string, token: string): Observable<any> { 
      const params = new HttpParams()
        .set('newPassword', pass)
        .set('token', token); 
      return this.http.post(environment.urls.getPassChangeUrl, null, { params });
    }
   
}
