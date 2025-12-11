import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { ILoginRes, iTokenDecode, LoginData } from '../models/auth.model';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';
import { ISignUpData } from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})

export class AuthService {
  private userData = new BehaviorSubject<iTokenDecode | null>(null);

  signup(data: ISignUpData) {
  const url = enviroment.apiURL + '/auth/signup';
  return this._http.post(url, data);
}

  apiURL = enviroment.apiURL + '/auth/login';
  constructor ( private _http:HttpClient , private _router:Router ){}
  login(data: LoginData) {

  return this._http.post<ILoginRes>(this.apiURL, data).pipe(
    tap({
      next: (res) => {
        console.log('tap next', res);

        const token = res.token;
        this.setToken(token);

        const decode = this.tokenDecode(token);
        console.log('decoded', decode);

        if (!decode) return;

        if (decode.role === 'admin') {
          console.log('navigate dashboard');
          this._router.navigate(['/dashboard']);
        } else {
          console.log('navigate home');
          this._router.navigate(['']);
        }

        this.userData.next(decode);
      },
      error: (err) => {
        console.log('tap error', err);
      }
    })
  );
}

  isValidToken(token:string){
    if(token){
      const decode = this.tokenDecode(token);
      if(decode){
        const exp = decode.exp * 1000;
        if(Date.now() < exp){
          return true;
        }
      }
    }
    return false;
  }
  isAuthanticateUser(){
    const token = this.getToken();
    if(token){
      if(this.isValidToken(token)){
        const decode = this.tokenDecode(token);
        if(decode?.role === 'user'){
          return true
        }
        return true;
      }
    }
    return false;
  }
  isAuthanticateAdmin(){
    const token = this.getToken();
    if(token){
      if(this.isValidToken(token)){
        const decode = this.tokenDecode(token);
        if(decode?.role === 'admin'){
          return true
        }
        return true;
      }
    }
    return false;
  }
  logout(){
    localStorage.removeItem(this.TOKEN_KEY);
    this.userData.next(null);
  }
  checkToken(){
    const token = this.getToken();
    if(!token){
      if(this.isValidToken(token!)){
        const decode = this.tokenDecode(token!);
        this.userData.next(decode);
      }else{
        this.logout();
      }

    }

  }
  getUserData(){
    return this.userData.asObservable();
  }

  private TOKEN_KEY : string = 'token';
  private setToken(token : string) {
    localStorage.setItem(this.TOKEN_KEY , token)
  }
  public getToken() : string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private tokenDecode(token:string):iTokenDecode | null{

    try{
      const decode = jwtDecode<iTokenDecode>(token);
      return decode;
    }
    catch(err){
      return null;
    }

  }
}


