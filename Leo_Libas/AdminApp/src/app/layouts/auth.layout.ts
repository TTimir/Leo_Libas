import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppSidebar } from '../../shared/sidebar/app.sidebar';
import { AppHeader } from '../../shared/header/app.header';
import { AppFooter } from '../../shared/footer/app.footer';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, AppSidebar, AppHeader, AppFooter],
  templateUrl: './auth.layout.html',
})
export class AuthLayout {}
