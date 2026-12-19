import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { SystemService } from '../../../services/SystemService';

@Component({
  selector: 'app-login',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(private router: Router, private service: SystemService, private fb: FormBuilder, private cd: ChangeDetectorRef) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    let navigatedAway = false;

    let obj = {
      username: this.loginForm.value.username,
      password: this.loginForm.value.password,
      rememberMe: this.loginForm.value.rememberMe
    };
    this.service.Data.ExecuteApi<any>('doLogin', obj)
    .then((res) => {
      if(res){
        localStorage.setItem('loginInTime', new Date().toISOString());
        if (this.loginForm.value.rememberMe) {
          this.service.App.setCookie("rememberme", "true", 7);
        }

        return this.service.loadAccountData().then((hasAccountData) => {
          if (!hasAccountData) {
            this.setLoginError('Something went wrong. Please try again.');
            return;
          }

          const returnUrl = this.router.parseUrl(this.router.url).queryParams['returnUrl'];
          const targetUrl = typeof returnUrl === 'string' && returnUrl.startsWith('/') && !returnUrl.startsWith('/login')
            ? returnUrl
            : '/dashboard';

          return this.router.navigateByUrl(targetUrl).then((navigated) => {
            if (navigated) {
              navigatedAway = true;
            } else {
              this.setLoginError('Unable to open the requested page.');
            }
          });
        });
      } else{
         this.setLoginError('Invalid username or password.');
        return;
      }
    })
    .catch(() => {
      this.setLoginError('Login failed. Please try again.');
    })
    .finally(() => {
      this.loading = false;
      if (!navigatedAway) {
        this.cd.detectChanges();
      }
    });
  }

  private setLoginError(message: string) {
    this.errorMessage = message;
    this.loginForm.patchValue({ password: '', rememberMe: false });
  }
}
