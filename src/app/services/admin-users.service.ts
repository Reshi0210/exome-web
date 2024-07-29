import { Observable, Subject } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { User } from '../models/user.model';
import { map } from 'rxjs/operators';
import { Order } from '../models/order.enum';
import { environment } from 'src/environments/environment';
import { Role } from '../models/role.model';
import { BlackList } from '../models/blacklist.model';
import { WhiteList } from '../models/whitelist.model';
import { Keyword } from '../models/keyword.model';
import { Exome } from '../models/exome.model';
import { FilterExome } from '../models/filterExome.model';
import { Patient } from '../models/patient.model';
import { GenesListDTO } from '../models/GenesListDTO.model';
import { GenesConfrontResponse } from '../models/genesConfrontResponse.model';

@Injectable({
  providedIn: 'root'
})
export class AdminUsersService {

  usersReloadRequired = new Subject<any>();

  constructor(private http: HttpClient) { }

  getRegisteredUsers(): Observable<User[]> {
    const defaultParams = new HttpParams()
      .set('filterValue', '')
      .set('order', 'asc')
      .set('property', 'email')
      .set('page', '0')
      .set('size', '-1');

    return this.getUsers(defaultParams)
      .pipe(
        map( (data: {total: number, users: User[]}) => data.users)
      );
  }

  getFilterUsers(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
    Observable<{total: number, users: User[]}> {
    const defaultParams = new HttpParams()
      .set('filterValue', filterText)
      .set('order', order === Order.desc ? 'desc' : 'asc')
      .set('property', filterProperty)
      .set('page', page.toString())
      .set('size', pageSize.toString());

    return this.getUsers(defaultParams);
  }

  getUserByUsername(username: string): Observable<User> {
    const params = new HttpParams()
      .set('email', username);

    return this.http.get(environment.urls.getUserByUserName, {params}).pipe(
      map(
        (user: any) => user
      )
    );
  }

  updateUser(user: User): Observable<any> {
    return this.http.post(environment.urls.updateUser, user);
  }

  private getUsers(filterParams: HttpParams): Observable<{total: number, users: User[]}> {
    return this.http.get(environment.urls.getFilterUsers, {params: filterParams}).pipe(
      map((data: any[]) => {
        return {
          total: data['total'],
          users: data['users'].map(item => item)
        };
      })
    );
  }

  
  deleteUser(id: string): Observable<any> {
    var ids:string [] = [];
    ids.push(id);
    return this.http.post(environment.urls.deleteUserList, ids);
  }

  getRegisteredRoles(): Observable<Role[]> {
    return this.http.get(environment.urls.getRoles).pipe(
      map((data: any[]) => data.map(item => item))
    );
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(environment.urls.getUser + id);
  }

  getFilterBlackList(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
    Observable<{total: number, blacklist: BlackList[]}> {
    const defaultParams = new HttpParams()
      .set('filterValue', filterText)
      .set('order', order === Order.desc ? 'desc' : 'asc')
      .set('property', filterProperty)
      .set('page', page.toString())
      .set('size', pageSize.toString());

      return this.http.get(environment.urls.getFilterBlackLists, {params: defaultParams}).pipe(
        map((data: any[]) => {
          return {
            total: data['total'],
            blacklist: data['blacklist'].map(item => item)
          };
        })
      );
  }

  getBlackList(id: string): Observable<BlackList> {
    return this.http.get<BlackList>(environment.urls.getBlackList + id);
  }

  updateBlackList(blackList: BlackList): Observable<any> {
    return this.http.post(environment.urls.updateBlackList, blackList);
  }

  deleteBlackList(id: string): Observable<any> {
    return this.http.delete(environment.urls.deleteBlackList + id);
  }

  getFilterWhiteList(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
    Observable<{total: number, whitelist: WhiteList[]}> {
    const defaultParams = new HttpParams()
      .set('filterValue', filterText)
      .set('order', order === Order.desc ? 'desc' : 'asc')
      .set('property', filterProperty)
      .set('page', page.toString())
      .set('size', pageSize.toString());

      return this.http.get(environment.urls.getFilterWhiteLists, {params: defaultParams}).pipe(
        map((data: any[]) => {
          return {
            total: data['total'],
            whitelist: data['whitelist'].map(item => item)
          };
        })
      );
  }

  getWhiteList(id: string): Observable<WhiteList> {
    return this.http.get<WhiteList>(environment.urls.getWhiteList + id);
  }

  updateWhiteList(blackList: WhiteList): Observable<any> {
    return this.http.post(environment.urls.updateWhiteList, blackList);
  }

  deleteWhiteList(id: string): Observable<any> {
    return this.http.delete(environment.urls.deleteWhiteList + id);
  }

  getFilterKeyword(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
    Observable<{total: number, keywords: Keyword[]}> {
    const defaultParams = new HttpParams()
      .set('filterValue', filterText)
      .set('order', order === Order.desc ? 'desc' : 'asc')
      .set('property', filterProperty)
      .set('page', page.toString())
      .set('size', pageSize.toString());

      return this.http.get(environment.urls.getFilterKeyword, {params: defaultParams}).pipe(
        map((data: any[]) => {
          return {
            total: data['total'],
            keywords: data['keywords'].map(item => item)
          };
        })
      );
  }

  getKeyword(id: string): Observable<Keyword> {
    return this.http.get<Keyword>(environment.urls.getKeyword + id);
  }

  updateKeyword(blackList: Keyword): Observable<any> {
    return this.http.post(environment.urls.updateKeyword, blackList);
  }

  deleteKeyword(id: string): Observable<any> {
    return this.http.delete(environment.urls.deleteKeyword + id);
  }

  getFilterExomeList(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
  Observable<{total: number, uploadexome: Exome[]}> {
  const defaultParams = new HttpParams()
    .set('filterValue', filterText)
    .set('order', order === Order.desc ? 'desc' : 'asc')
    .set('property', filterProperty)
    .set('page', page.toString())
    .set('size', pageSize.toString());

    return this.http.get(environment.urls.getFilterExomeList, {params: defaultParams}).pipe(
      map((data: any[]) => {
        return {
          total: data['total'],
          uploadexome: data['uploadexome'].map(item => 
            {
              if(item.status == 1)
              {
                 item.status = "Waiting";
              }
              else if(item.status == 2)
              {
                 item.status = "Processing";
              }
              else if(item.status == 3)
              {
                 item.status = "Finished";
              }
              else if(item.status == 4)
              {
                 item.status = "Error";
              }

              return item 
            })
        };
      })
    );
    }

  preUpdateExome(file: File, genoma: string)
  {
    const fd: FormData = new FormData();
    fd.append('file', file);

    return this.http.post(environment.urls.preUpdateExome + genoma, fd)
        .pipe(
          map(respuesta => {
            if (!respuesta) {
              
            }
            return respuesta;
          })
        );
  }

  getFilterExomePerformedList(filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
  Observable<{total: number, filterexome: FilterExome[]}> {
  const defaultParams = new HttpParams()
    .set('filterValue', filterText)
    .set('order', order === Order.desc ? 'desc' : 'asc')
    .set('property', filterProperty)
    .set('page', page.toString())
    .set('size', pageSize.toString());

    return this.http.get(environment.urls.getFilterExomePerformedList, {params: defaultParams}).pipe(
      map((data: any[]) => {
        return {
          total: data['total'],
          filterexome: data['filterexome'].map(item => 
            {
              if(item.status == 1)
              {
                 item.status = "Waiting";
              }
              else if(item.status == 2)
              {
                 item.status = "Processing";
              }
              else if(item.status == 3)
              {
                 item.status = "Error";
              }
              else if(item.status == 4)
              {
                 item.status = "Finished";
              }

              return item 
            })
        };
      })
    );
  }
 
  getFilterPatient(genome: string, all: boolean, filterText: string, filterProperty: string, order: Order, page: number, pageSize: number ): 
  Observable<{total: number, patients: Patient[]}> {
  const defaultParams = new HttpParams()
    .set('genome', genome)
    .set('all', all)
    .set('filterValue', filterText)
    .set('order', order === Order.desc ? 'desc' : 'asc')
    .set('property', filterProperty)
    .set('page', page.toString())
    .set('size', pageSize.toString());

    return this.http.get(environment.urls.getFilterPatientList, {params: defaultParams}).pipe(
      map((data: any[]) => {
        return {
          total: data['total'],
          patients: data['patients'].map(item => item)
        };
      })
    );
  }

  saveExome(fileName: string)
  {
    const defaultParams = new HttpParams()
    .set('name_file', fileName);
    return this.http.get(environment.urls.saveUploadExome, {params: defaultParams})
        .pipe(
          map(respuesta => {
            if (!respuesta) {
              
            }
            return respuesta;
          })
        );
  }

  saveFilter(filter: any)
  {
    return this.http.post(environment.urls.saveFilterExome, filter)
        .pipe(
          map(respuesta => {
            if (!respuesta) {
              
            }
            return respuesta;
          })
        );
  }

  downloadFilterExome(id: string): Observable<any>
  {
    return this.http.get(environment.urls.downloadFilterExome + id, { responseType: 'blob'})
        .pipe(
          map(respuesta => {
            if (!respuesta) {
              
            }
            return respuesta;
          })
        );
  }

  downloadExome(id: string): Observable<any>
  {
    return this.http.get(environment.urls.downloadExome + id, { responseType: 'blob'})
        .pipe(
          map(respuesta => {
            if (!respuesta) {
              
            }
            return respuesta;
          })
        );
  }

  getConfrontedGenes(genesListDTO:GenesListDTO): Observable<any> {
    return this.http.post(environment.urls.getConfrontGenesList,genesListDTO);
  }

}
