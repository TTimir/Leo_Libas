import { Route, Routes } from '@angular/router';
import { AuthGuard } from '../shared/AuthGuard';
import { AuthLayout } from './layouts/auth.layout';
import { SidebarMenuItem, sidebarSections } from '../shared/sidebar/app.sidebar';

function collectRoutes(items: SidebarMenuItem[], routes: Route[] = []): Route[] {
  for (const item of items) {
    if (item.route && item.component) {
      routes.push({
        path: item.route.replace(/^\/+/, ''),
        loadComponent: item.component,
      });
    }

    if (item.children?.length) {
      collectRoutes(item.children as SidebarMenuItem[], routes);
    }
  }

  return routes;
}

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./account/login/login').then((m) => m.Login) },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: '',
    component: AuthLayout,
    canActivate: [AuthGuard],
    children: sidebarSections.flatMap((section) => collectRoutes(section.items)),
  },
  { path: '**', redirectTo: 'dashboard' },
];
