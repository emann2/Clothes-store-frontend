// src/app/core/services/users.services.ts

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { IUser, IUserResponse, IUsersResponse } from '../models/user.model';
@Injectable({
  providedIn: 'root',
})
export class UserServices {
  apiURL = enviroment.apiURL + '/users';

  constructor(private _http: HttpClient) {}


  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }


  getAllUsers(): Observable<IUsersResponse> {
    return this._http.get<IUsersResponse>(this.apiURL, {
      headers: this.getAuthHeaders()
    });
  }


  getCurrentUser(): Observable<IUserResponse> {
    return this._http.get<IUserResponse>(`${this.apiURL}/me`, {
      headers: this.getAuthHeaders()
    });
  }


  updateCurrentUser(userData: {
    username: string;
    phoneNumber: string;
    address: string;
  }): Observable<IUserResponse> {
    return this._http.put<IUserResponse>(`${this.apiURL}/me`, userData, {
      headers: this.getAuthHeaders()
    });
  }
}
