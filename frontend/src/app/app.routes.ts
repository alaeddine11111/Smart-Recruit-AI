import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { CANDIDATE_ROUTES, RECRUITER_ROUTES } from './features/offres/offres.routes';
import { roleGuard } from './core/role.guard';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  { path: 'connexion', loadComponent: () => import('./features/auth/auth-page').then(m => m.AuthPage), data: { mode: 'login' } },
  { path: 'inscription', loadComponent: () => import('./features/auth/auth-page').then(m => m.AuthPage), data: { mode: 'register' } },
  { path: '', pathMatch: 'full', redirectTo: 'connexion' },
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: 'tableau-de-bord', canActivate: [authGuard], loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'mon-profil', canActivate: [authGuard], loadComponent: () => import('./features/account/account-profile-page').then(m => m.AccountProfilePage) },
      { path: 'mon-cv', canActivate: [authGuard], loadComponent: () => import('./features/condidat/cv-page').then(m => m.CvPage) },
      { path: 'recommandations', canActivate: [authGuard], loadComponent: () => import('./features/condidat/recommendations-page').then(m => m.RecommendationsPage) },
      { path: 'mes-candidatures', canActivate: [authGuard, roleGuard(['CANDIDAT'])], loadComponent: () => import('./features/condidat/applications-page').then(m => m.ApplicationsPage) },
      { path: 'preparation-entretien', canActivate: [authGuard, roleGuard(['CANDIDAT'])], loadComponent: () => import('./features/condidat/interview-preparation-page').then(m => m.InterviewPreparationPage) },
      { path: 'admin/demandes', canActivate: [authGuard, roleGuard(['ADMIN'])], loadComponent: () => import('./features/admin/demandes-page').then(m => m.DemandesPage) },
      { path: 'design-system', loadComponent: () => import('./features/design-system/design-system-page').then(m => m.DesignSystemPage) },
      { path: 'offres', children: CANDIDATE_ROUTES },
      { path: 'recruteur', children: RECRUITER_ROUTES },
    ],
  },
  { path: '**', redirectTo: 'connexion' },
];