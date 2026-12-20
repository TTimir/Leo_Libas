import { ChangeDetectorRef, Component, AfterViewInit, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { DateFormatService } from '../../services/DateFormatService';
import { SystemService } from '../../services/SystemService';
import { toggleAppSidebar } from '../../app/app';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './app.header.html',
})
export class AppHeader implements AfterViewInit, OnDestroy {
  @ViewChild('themeSwitcher') themeSwitcher!: ElementRef<HTMLInputElement>;
  readonly toggleSidebar = toggleAppSidebar;
  private logoSubscription?: Subscription;

  constructor(public dateFormatService: DateFormatService, public service: SystemService, private cd: ChangeDetectorRef) {}

  ngAfterViewInit() {
    this.initializeTheme();
    this.service.HasAccountData.then((hasAccount) => {
      if (hasAccount) {
        this.refreshCompanyLogo();
      }
    });
    this.logoSubscription = this.service.CompanyLogoChanged.subscribe(() => {
      if (this.service.Account?.Admin_ID > 0) {
        this.refreshCompanyLogo();
      }
    });
  }

  ngOnDestroy() {
    this.logoSubscription?.unsubscribe();
  }

  private refreshCompanyLogo() {
    this.service.LoadCompanyLogo().then(() => this.cd.detectChanges());
  }

  logout() {
    this.service.Data.ExecuteApi<any>('doLogout')
      .then(() => this.service.redirectToLogout(), () => this.service.redirectToLogout());
  }

  initializeTheme() {
    const themeSwitcher = document.getElementById('theme-switcher') as HTMLInputElement | null;
    const themeBox = themeSwitcher?.closest('.theme-switcher-wrapper')?.querySelector<HTMLElement>('.box') ?? null;
    const savedTheme = localStorage.getItem('theme');
    const theme = savedTheme === 'dark' ? 'dark' : 'light';

    document.documentElement.setAttribute('data-bs-theme', theme);
    if (themeSwitcher) {
      themeSwitcher.checked = theme === 'dark';
    }
    this.updateThemeSwitcher(theme, themeBox);

    if (themeSwitcher) {
      themeSwitcher.addEventListener('change', (e) => {
        const nextTheme = (e.target as HTMLInputElement).checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-bs-theme', nextTheme);
        localStorage.setItem('theme', nextTheme);
        this.updateThemeSwitcher(nextTheme, themeBox);
      });
    }
  }

  private updateThemeSwitcher(theme: 'light' | 'dark', themeBox: HTMLElement | null) {
    themeBox?.classList.toggle('light', theme === 'light');
    themeBox?.classList.toggle('dark', theme === 'dark');
  }
}
