import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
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
    public readonly CompanyLogoChanged = new Subject<void>();
    public CompanyLogoUrl: string = '';

    public async LoadCompanyLogo(): Promise<void> {
        try {
            const data = await this.Data.ExecuteApi<any[]>('7C1E2A90-4B3D-4E5F-9A6B-2D8F1C0E5A37', { Admin_ID: this.Account?.Admin_ID ?? 0 });
            const logoSetting = Array.isArray(data) ? data.find(s => s.SettingKey === 'Company_Logo') : null;
            const rawUrl = logoSetting?.DesktopImageUrl || logoSetting?.MobileImageUrl || logoSetting?.SettingValue || '';
            this.CompanyLogoUrl = rawUrl
                ? (/^(https?:)?\/\//i.test(rawUrl) || rawUrl.startsWith('/') || rawUrl.startsWith('data:')
                    ? rawUrl
                    : '/uploads/products/' + rawUrl)
                : '';
        } catch {
            this.CompanyLogoUrl = '';
        }
    }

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

    ReadUploadFile(file: File, allowedExtensions: string[] = []): Promise<{ base64: string; fileSize: number } | null> {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result as string;
                if (result && result.startsWith('data:')) {
                    if (allowedExtensions.length > 0 && !this.isAllowedFileContent(result, allowedExtensions)) {
                        console.error(`ReadUploadFile: ${file.name} content does not match allowed file types. Allowed: ${allowedExtensions.join(', ')}`);
                        resolve(null);
                        return;
                    }
                    resolve({
                        base64: result,
                        fileSize: file.size
                    });
                } else {
                    console.error('ReadImageFile: Invalid result format', result);
                    resolve(null);
                }
            };
            reader.onerror = (error) => {
                console.error('ReadImageFile: FileReader error', error);
                resolve(null);
            };
            reader.onabort = () => {
                console.error('ReadImageFile: FileReader aborted');
                resolve(null);
            };
            try {
                reader.readAsDataURL(file);
            } catch (error) {
                console.error('ReadImageFile: Exception during readAsDataURL', error);
                resolve(null);
            }
        });
    }

    private isAllowedFileContent(dataUrl: string, allowedExtensions: string[]): boolean {
        const base64 = dataUrl.substring(dataUrl.indexOf(',') + 1);
        const headerBytes = this.decodeBase64Header(base64, 18);
        if (!headerBytes) return false;
        return allowedExtensions.some(ext => this.matchesExtensionSignature(ext.toLowerCase(), headerBytes));
    }

    private decodeBase64Header(base64: string, byteCount: number): Uint8Array | null {
        const charsNeeded = Math.ceil(byteCount / 3) * 4;
        try {
            const binary = atob(base64.substring(0, charsNeeded));
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }
            return bytes;
        } catch {
            return null;
        }
    }

    private matchesExtensionSignature(extension: string, bytes: Uint8Array): boolean {
        switch (extension) {
            case '.png':
                return this.startsWithBytes(bytes, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
            case '.jpg':
            case '.jpeg':
                return this.startsWithBytes(bytes, [0xFF, 0xD8, 0xFF]);
            case '.gif':
                return this.startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38]);
            case '.bmp':
                return this.startsWithBytes(bytes, [0x42, 0x4D]);
            case '.webp':
                return this.startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
                    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
            case '.pdf':
                return this.startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46]);
            case '.zip':
                return this.startsWithBytes(bytes, [0x50, 0x4B, 0x03, 0x04]) ||
                    this.startsWithBytes(bytes, [0x50, 0x4B, 0x05, 0x06]) ||
                    this.startsWithBytes(bytes, [0x50, 0x4B, 0x07, 0x08]);
            case '.svg': {
                const text = this.bytesToString(bytes).trimStart();
                return text.startsWith('<');
            }
            case '.json': {
                const text = this.bytesToString(bytes).trimStart();
                return text.startsWith('{') || text.startsWith('[');
            }
            case '.txt':
            case '.csv':
                return !/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(this.bytesToString(bytes));
            default:
                return true;
        }
    }

    private startsWithBytes(bytes: Uint8Array, signature: number[]): boolean {
        if (bytes.length < signature.length) return false;
        return signature.every((b, i) => bytes[i] === b);
    }

    private bytesToString(bytes: Uint8Array): string {
        return String.fromCharCode(...Array.from(bytes));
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
