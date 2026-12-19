import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AccountDetail, CategoryModel, ProductModel } from '../shared/CommonModel';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})

export class SystemService {
    public App: AppHelper;
    public Data: DataHelper;
    public _dataPromise: Deffered<boolean> = new Deffered<boolean>();
    public get HasAccountData(): Promise<boolean>{
        return this._dataPromise.Promise;
    };
    public isIdeal: boolean = false;
    public Account: AccountDetail;

    constructor(private http: HttpClient, public router: Router) {
        this.Account = <AccountDetail>{};
        this.App = new AppHelper();
        this.Data = new DataHelper(http, this.App, this);
        this.loadAccountData();

        if(!this.isIdeal && router.url.indexOf("/login") < 0){
            setTimeout(() => {
                this.loadAccountData()
            }, 20000)
        }
    }

    loadAccountData(): Promise<boolean>{
        const deferred = new Deffered<boolean>();
        this._dataPromise = deferred;

        try {
            this.Data.ExecuteApi('646ABA4B-1F30-424A-A824-DFB9A55B4513').then(data => {
                if(data && typeof data === 'object'){
                    this.Account = <AccountDetail>data;
                    deferred.Resolve(this.Account.Admin_ID > 0);
                }else{
                    deferred.Resolve(false);
                }
            }, () => {
                deferred.Resolve(false);
            });
        } catch (error) {
            deferred.Resolve(false);
        }

        return deferred.Promise;
    }

    
    redirectToLogout(returnUrl?: string): Promise<boolean> {
        this.resetPromise(true);
        this.App.deleteCookie('session');
        this.Account = <AccountDetail>{Admin_ID : 0};
        let promise: Promise<boolean>;
        if (returnUrl) {
            promise = this.router.navigate(['/login'], { queryParams: { returnUrl }, replaceUrl: true });
        } else {
            promise = this.router.navigate(['/login']);
            promise.then(()=>{
                window.location.reload();
            })
        }
        return promise
    }

    resetPromise(setResult?: boolean){
        this._dataPromise = new Deffered<boolean>();
        if(setResult){
            this._dataPromise.Resolve(false);
        }
    }
}

class DataHelper{
    constructor(private http: HttpClient, public App: AppHelper, public service: SystemService) {}

    GetCategoryList(adminID: number): Promise<CategoryModel[]> {
        return new Promise<CategoryModel[]>((resolve) => {
            this.ExecuteApi<CategoryModel[]>('AF51FF55-4F05-49B4-825F-C7E43AFFADC8', { Admin_ID: adminID }).then((data) => {
                resolve(Array.isArray(data) ? data : []);
            },
            () =>{
                resolve([]);
            });
        });
    }

    GetProductList(adminID: number): Promise<ProductModel[]> {
        return new Promise<ProductModel[]>((resolve) => {
            this.ExecuteApi<ProductModel[]>('DD2F8E39-D034-4755-A34A-5D825DE80FC3', { Admin_ID: adminID }).then((data) => {
                resolve(Array.isArray(data) ? data : []);
            },
            () =>{
                resolve([]);
            });
        });
    }

    async ExecuteApi<T>(...args: any[]): Promise<T | null>{
        let action = args[0];
        let postData = args[1];
        let response: Response;
        let getRespone: any;
        if(typeof(postData) == 'string' || typeof(postData) == 'number' || typeof(postData) == 'boolean'){
            getRespone = async () => {
                return await fetch('api/' + action + '/' + postData,
                {
                    method: 'POST',
                    // credentials: 'include',
                    cache: 'no-cache',
                    headers: {
                        'sid': this.App.getCookie('session') ?? "",
                        'Content-Type': 'application/json',
                        // 'Accept': 'application/json'
                    },
                    redirect: 'follow',
                    referrerPolicy: 'no-referrer',
                    body: null
                })
            }
            response = await getRespone();
        }else{
            getRespone = async () => {
                return await fetch('api/' + action,
                {
                    method: 'POST',
                    // credentials: 'include',
                    cache: 'no-cache',
                    headers: {
                        'sid': this.App.getCookie('session') ?? "",
                        'Content-Type': 'application/json',
                        // 'Accept': 'application/json'
                    },
                    redirect: 'follow',
                    referrerPolicy: 'no-referrer',
                    body: JSON.stringify(postData || {})
                })
            }
            response = await getRespone();
        }
        let retry = 0;
        if (retry < 3 && response.status == 411) {
          response = await getRespone();
          retry++;
        }

        if(response.status == 401 && this.service.router.url.indexOf("/login") < 0){
          this.service.redirectToLogout(this.service.router.url);
        }

        if(response.headers.get("X-Type")){
        }

        const contentType = response.headers.get("Content-Type");

        if(contentType && contentType.indexOf("application/json") > -1){
            return await response.json();
        }
        if(contentType && contentType.indexOf("text/plain") > -1){
            return await <any>response.text();
        }
        return null;
    }


}

class AppHelper{
    setCookie(cname: string, cvalue: string, date: Date | number): void {
        let d = new Date();
        if(date instanceof Date){
            d = <Date>date;
        }else{
            d.setTime(d.getTime() + (<number>date * 24 * 60 * 60 * 1000));
        }
        let expires = "expires=" + d.toUTCString();
        document.cookie = cname + "=" + encodeURIComponent(cvalue) + ";" + expires + ";path=/;domain=" + document.location.host;
    }

    getCookie(cname: string): string | null {
        const name = cname + "=";
        const cookies = document.cookie.split(";");

        for (let i = 0; i < cookies.length; i++) {
            let cookie = cookies[i];

            while (cookie.charAt(0) === " ") {
                cookie = cookie.substring(1);
            }

            if (cookie.indexOf(name) === 0) {
                return decodeURIComponent(cookie.substring(name.length));
            }
        }

        return null;
    }

    deleteCookie(cname: string): void {
      document.cookie = cname + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=" + document.location.host;
    }

}

class Deffered<T>{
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
