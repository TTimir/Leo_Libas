import { Component, Input, DestroyRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SidebarMenuItem, sidebarSections } from '../sidebar/app.sidebar';
import { AppMenuItem } from './app.menuItem';

export class BreadcrumbItemModel {
  label: string = '';
  url: string = '';
  active: boolean = false;
}

@Component({
  selector: 'app-menu',
  template: `
    <nav class="sidebar">
      <div class="sidebar-header">
        <a href="#" class="sidebar-brand">
          Meg<span>Tech</span>
        </a>
        <div class="sidebar-toggler">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
      <div class="sidebar-body">
        <ul class="nav" id="sidebarNav">
          @for (section of sections; track $index) {
            <ng-container>
              <li class="nav-item nav-category">{{ section.title }}</li>
              @for (item of section.items; track $index) {
                <app-menuItem [item]="item"></app-menuItem>
              }
            </ng-container>
          }
        </ul>
      </div>
    </nav>
    
    <nav aria-label="breadcrumb" class="mt-3">
      <ol class="breadcrumb">
        @for(item of breadcrumbItems; track item.url; let i = $index){
          <li class="breadcrumb-item" [class.active]="item.active" [attr.aria-current]="item.active ? 'page' : null">
            @if(i === 0){
              <a [routerLink]="item.url">{{ item.label }}</a>
            }
            @if(i !== 0){
              <span>{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  imports: [AppMenuItem, RouterLink]
})
export class AppMenu {
  @Input() menuData: SidebarMenuItem[] = [];
  sections: any[] = [];
  breadcrumbItems: BreadcrumbItemModel[] = [];
  
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.pushMenus();
    this.setBreadcrumbs();

    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.setBreadcrumbs();
      });
  }

  private pushMenus() {
    this.menuData = sidebarSections.flatMap((section) => section.items);
    this.buildSections();
  }

  private buildSections() {
    const sectionMap = new Map<string, SidebarMenuItem[]>();
    
    for (const item of this.menuData) {
      if (!item || !item.title) continue;
      
      const section = item.section || 'Main';
      
      if (!sectionMap.has(section)) {
        sectionMap.set(section, []);
      }
      
      const sectionItems = sectionMap.get(section);
      if (sectionItems) {
        sectionItems.push(item);
      }
    }
    
    this.sections = Array.from(sectionMap.entries()).map(([title, items]) => {
      return {
        title,
        items: items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      };
    });
  }

  private setBreadcrumbs(): void {
    try {
      const url = this.router.url.split('?')[0].split('#')[0];
      const urlSegments = url.split('/').filter(segment => segment.length > 0);

      this.breadcrumbItems = [];
      
      const homeItem = new BreadcrumbItemModel();
      homeItem.label = 'Home';
      homeItem.url = '/dashboard';
      homeItem.active = urlSegments.length === 0 || (urlSegments.length === 1 && urlSegments[0] === 'dashboard');
      this.breadcrumbItems.push(homeItem);

      let currentPath = '';
      for (let i = 0; i < urlSegments.length; i++) {
        currentPath += '/' + urlSegments[i];
        
        if (urlSegments[i] === 'dashboard') continue;

        const item = new BreadcrumbItemModel();
        item.label = this.capitalizeFirstLetter(urlSegments[i]);
        item.url = currentPath;
        item.active = i === urlSegments.length - 1;
        this.breadcrumbItems.push(item);
      }
    } catch (error) {
      console.error('Error building breadcrumbs:', error);
      const item = new BreadcrumbItemModel();
      item.label = 'Home';
      item.url = '/dashboard';
      item.active = true;
      this.breadcrumbItems = [item];
    }
  }

  private capitalizeFirstLetter(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
