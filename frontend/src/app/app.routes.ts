import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { LayoutComponent } from './core/layout/layout.component';
import { CalendarComponent } from './features/calendar/calendar.component';
import { SalasComponent } from './features/salas/salas.component';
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
