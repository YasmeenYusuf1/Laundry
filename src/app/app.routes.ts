import { DashboardComponent } from './features/dashboard/dashboard.component';
import { Routes } from '@angular/router';
import { LaundryComponent } from './features/laundry/laundry.component';

export const routes: Routes = [
  { path: "", loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'laundry', loadComponent: () => import('./features/laundry/laundry.component').then(m => m.LaundryComponent) },
  { path: 'laundry/add', loadComponent: () => import('./features/laundry/laundry.component').then(m => m.LaundryComponent) },
  { path: 'laundry/:id', loadComponent: () => import('./features/details/details.component').then(m => m.DetailsComponent) },
];