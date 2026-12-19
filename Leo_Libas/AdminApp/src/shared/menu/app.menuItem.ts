import { Component, Input, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarMenuItem } from '../sidebar/app.sidebar';

@Component({
  selector: 'app-menuItem',
  template: `
    @if(item.route && !item.children?.length){
      <li class="nav-item" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.exact === true }">
        <a [routerLink]="item.route" class="nav-link">
          <i class="link-icon" [attr.data-lucide]="item.icon"></i>
          <span class="link-title">{{ item.title }}</span>
        </a>
      </li>
    }

    @if(item.children?.length){
      <li class="nav-item" [class.active]="isActive" #menuItem>
        <a class="nav-link" (click)="toggleOpen()" [class.active]="isActive">
          <i class="link-icon" [attr.data-lucide]="item.icon"></i>
          <span class="link-title">{{ item.title }}</span>
          <i class="link-arrow" [class.rotate]="isOpen" data-lucide="chevron-down"></i>
        </a>
        <div class="collapse" [class.show]="isOpen" data-bs-parent="#sidebarNav" [id]="item.collapseId">
          <ul class="nav sub-menu">
            @for (child of item.children; track $index) {
              <li class="nav-item" [class.active]="isChildActive(child.route)">
                <a [routerLink]="child.route" class="nav-link" routerLinkActive="active">{{ child.title }}</a>
              </li>
            }
          </ul>
        </div>
      </li>
    }
  `,
  imports: [RouterLink, RouterLinkActive]
})
export class AppMenuItem {
  @Input() item!: SidebarMenuItem;
  isOpen = false;
  isActive = false;

  constructor(private router: Router) {}

  toggleOpen() {
    if (this.item.children?.length) {
      this.isOpen = !this.isOpen;
    }
  }

  @HostListener('click')
  handleClick() {
    if (this.item.route && !this.item.children?.length) {
      this.router.navigate([this.item.route]);
    }
  }

  isChildActive(childRoute: string | undefined): boolean {
    if (!childRoute) return false;
    return this.router.url === childRoute || this.router.url.startsWith(childRoute + '/');
  }
}
