import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login';
import { LayoutComponent } from './core/layout/layout';
import { CalendarComponent } from './features/calendar/calendar';
import { SalasComponent } from './features/salas/salas';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: 'app', 
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'calendar', component: CalendarComponent },
      { path: 'salas', component: SalasComponent },
      { path: '', redirectTo: 'calendar', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: 'app/calendar', pathMatch: 'full' },
  { path: '**', redirectTo: 'app/calendar' }
];
