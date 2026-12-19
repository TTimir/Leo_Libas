import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { SystemService } from '../services/SystemService';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  public deffered = new Deffered<boolean>();
  public lastUrl: string = '';

  constructor(private router: Router, private service: SystemService) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    this.lastUrl = state.url;
    const targetUrl = state.url.startsWith('/') ? state.url.substring(1) : state.url;
    this.service.HasAccountData.then((hasAccountData)=>{
      if(!hasAccountData){
        this.service.redirectToLogout(this.lastUrl);
        this.deffered.Resolve(false);
        return;
      }
      window.setTimeout((innerState: RouterStateSnapshot) => {
        this.service.Data.ExecuteApi<any>('2F19A209-51C1-47DA-BB4E-4DA19DFCC20F', { route: targetUrl }).then(data => {
          if(data == targetUrl){
            this.deffered.Resolve(true);
          }else{
            this.deffered.Resolve(false);
          }
          },()=>{
            this.deffered.Resolve(false);
          });
        }, 10);
      },(_err) => {
      this.service.redirectToLogout(this.lastUrl);
      this.deffered.Resolve(false);
    })
    return this.deffered.Promise;
  }
}

class Deffered<T> {
  Promise: Promise<T>;
  Resolve!: (value: T | PromiseLike<T>) => void;
  Reject!: (reason?: any) => void;

  constructor() {
    this.Promise = new Promise<T>((resolve, reject) => {
      this.Resolve = resolve;
      this.Reject = reject;
    });
  }
}
