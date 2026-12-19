import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { DateFormatService } from '../../services/DateFormatService';
import { SystemService } from '../../services/SystemService';
import { toggleAppSidebar } from '../../app/app';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './app.header.html',
})
export class AppHeader implements AfterViewInit {
  @ViewChild('themeSwitcher') themeSwitcher!: ElementRef<HTMLInputElement>;
  readonly toggleSidebar = toggleAppSidebar;

  constructor(public dateFormatService: DateFormatService, private service: SystemService) {}

  ngAfterViewInit() {
    this.initializeTheme();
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
