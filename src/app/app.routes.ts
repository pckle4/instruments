import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/harmonium/harmonium.component').then(m => m.HarmoniumComponent) },
  { path: 'piano', loadComponent: () => import('./features/piano/piano.component').then(m => m.PianoComponent) },
  { path: '**', redirectTo: '' }
];
