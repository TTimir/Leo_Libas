import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Route, RouterLink, RouterLinkActive } from '@angular/router';
import { SystemService } from '../../services/SystemService';
import { toggleAppSidebar } from '../../app/app';

export interface MenuItem {
  title: string;
  icon?: string;
  route?: string;
  section?: MenuSection;
  order?: number;
  exact?: boolean;
  component?: Route['loadComponent'];
  children?: MenuItem[];
}

export type SidebarMenuItem = MenuItem & { collapseId: string };

export type SidebarSection = {
  title: string;
  items: SidebarMenuItem[];
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveMenuPath(item: MenuItem, parentPath = ''): string {
  if (item.route) {
    return item.route.replace(/^\/+|\/+$/g, '');
  }
  return [parentPath, slugify(item.title)].filter(Boolean).join('/');
}

function withNavMeta(item: MenuItem, parentPath = ''): SidebarMenuItem {
  const path = resolveMenuPath(item, parentPath);
  const hasChildren = !!item.children?.length;
  return {
    ...item,
    route: hasChildren && !item.route ? undefined : `/${path}`,
    collapseId: `collapse-${slugify(parentPath ? `${parentPath}-${item.title}` : item.title)}`,
    children: item.children?.map((child) => withNavMeta(child, path)),
  };
}

export function buildSidebarMenu(): SidebarSection[] {
  const items: MenuItem[] = [];

  items.push({
    title: 'Dashboard',
    icon: 'box',
    section: MenuSection.Main,
    order: 1,
    exact: true,
    component: () => import('../../app/dashboard/dashboard').then((m) => m.Dashboard),
  });
  items.push({
    title: 'Email',
    icon: 'mail',
    section: MenuSection.WebApps,
    order: 1,
    children: [
      {
        title: 'Inbox',
        component: () => import('../../app/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        title: 'Read',
        component: () => import('../../app/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        title: 'Compose',
        component: () => import('../../app/dashboard/dashboard').then((m) => m.Dashboard),
      },
    ],
  });
  items.push({
    title: 'Manage Saree',
    icon: 'shirt',
    route: '/sarees',
    section: MenuSection.ProductManagement,
    order: 1,
    exact: true,
    component: () => import('../../app/sarees/sareesmaster').then((m) => m.Sareesmaster),
  });
  items.push({
    title: 'Categories',
    icon: 'tags',
    section: MenuSection.ProductManagement,
    order: 2,
    exact: true,
    component: () => import('../../app/categories/categories').then((m) => m.Categories),
  });
  items.push({
    title: 'Home Sections',
    icon: 'home',
    section: MenuSection.HomeSections,
    order: 1,
    exact: true,
    component: () => import('../../app/home-sections/home-sections').then((m) => m.HomeSections),
  });
  items.push({
    title: 'Home Products',
    icon: 'link',
    route: '/home-section-products',
    section: MenuSection.HomeSections,
    order: 2,
    exact: true,
    component: () =>
      import('../../app/home-section-products/home-section-products').then(
        (m) => m.HomeSectionProducts,
      ),
  });
  items.push({
    title: 'Website Settings',
    icon: 'globe',
    section: MenuSection.Website,
    order: 1,
    exact: true,
    component: () => import('../../app/website-settings/website-settings').then((m) => m.WebsiteSettings),
  });
  items.push({
    title: 'Users',
    icon: 'users',
    section: MenuSection.Data,
    order: 1,
    exact: true,
    component: () => import('../../app/users/users').then((m) => m.Users),
  });

  const sectionMap = new Map<string, SidebarMenuItem[]>();

  for (const item of items) {
    if (!item?.title) {
      continue;
    }

    const section = item.section || MenuSection.Main;
    const sectionItems = sectionMap.get(section) ?? [];
    sectionItems.push(withNavMeta(item));
    sectionMap.set(section, sectionItems);
  }

  return Array.from(sectionMap.entries()).map(([title, sectionItems]) => ({
    title,
    items: sectionItems.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  }));
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app.sidebar.html',
})
export class AppSidebar implements OnInit, OnDestroy {
  sections: SidebarSection[] = sidebarSections;
  readonly toggleSidebar = toggleAppSidebar;
  private logoSubscription?: Subscription;

  constructor(public service: SystemService, private cd: ChangeDetectorRef) {}

  ngOnInit() {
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
}

export const MenuSection = {
  Main: 'Main',
  WebApps: 'Web Apps',
  ProductManagement: 'Manage Saree Specs',
  HomeSections: 'Manage Home Sections',
  Website: 'Website',
  Data: 'Data',
} as const;

export type MenuSection = (typeof MenuSection)[keyof typeof MenuSection];

export const sidebarSections = buildSidebarMenu();
