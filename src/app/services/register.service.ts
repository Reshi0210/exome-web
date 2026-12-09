import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API } from './api-urls';
import { User } from '../models/user.model';
import { Observable } from 'rxjs';
import { UserDto } from '../models/user-dto';

@Injectable({
  providedIn: 'root'
})
export class RegisterService {

  constructor(private http: HttpClient) { }


  registerUser(user: UserDto): Observable<any>{
    return this.http.post(API.register, user)}


    ActivateUser(token: string): Observable<any> { 
      const params = new HttpParams().set('token', token);
       return this.http.post(API.activate, null, { params });
    }


    requestChangePass(email: string): Observable<any> { 
      const params = new HttpParams().set('email', email);
       return this.http.post(API.passwordResetRequest, null, { params });
    }

    passReset(pass: string, token: string): Observable<any> { 
      const params = new HttpParams()
        .set('newPassword', pass)
        .set('token', token); 
      return this.http.post(API.passwordReset, null, { params });
    }
   
}
