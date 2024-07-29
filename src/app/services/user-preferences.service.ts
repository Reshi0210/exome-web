import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserPreferencesService {

  getUsername(): string {
    return localStorage.getItem('username');
  }

  getItemsPerPage(): number {
    return 10;
  }
}
