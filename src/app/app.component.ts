import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <main class="app-container">
      <header class="app-header glass-panel flex-header">
         <div class="header-text">
             <h1>Web Audio Studio</h1>
             <p class="subtitle">Harmonium & Grand Piano</p>
         </div>
         <nav class="nav-links">
             <a routerLink="/" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active" class="nav-btn">Harmonium</a>
             <a routerLink="/piano" routerLinkActive="active" class="nav-btn accent-nav">Grand Piano</a>
         </nav>
      </header>

      <div class="router-wrapper">
         <router-outlet></router-outlet>
      </div>

      <footer class="app-footer">
        <p>made with ❤️ and ☕ all rights reserved <a href="https://nowhile.com" target="_blank" rel="noopener noreferrer">nowhile.com</a></p>
      </footer>
    </main>
  `,
  styles: [`
    .app-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 16px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      min-height: 100vh;
    }
    .app-header {
      padding: 24px;
      background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%);
    }
    .flex-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }
    .header-text h1 {
      font-size: 2.2rem;
      background: -webkit-linear-gradient(45deg, var(--accent-color), #a2d2ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 4px;
    }
    .subtitle {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .nav-links {
      display: flex;
      gap: 12px;
      background: rgba(0,0,0,0.2);
      padding: 8px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.05);
    }
    .nav-btn {
      color: var(--text-primary);
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-family: 'Outfit', sans-serif;
      font-weight: 500;
      transition: all 0.2s;
    }
    .nav-btn:hover {
      background: rgba(255,255,255,0.1);
    }
    .nav-btn.active {
      background: var(--accent-color);
      color: #000;
      box-shadow: 0 0 15px rgba(88,166,255,0.3);
    }
    
    .router-wrapper {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
    }

    .app-footer {
      margin-top: auto;
      text-align: center;
      padding-top: 32px;
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-family: 'Outfit', sans-serif;
    }
    .app-footer a {
      color: var(--accent-color);
      text-decoration: none;
      transition: color 0.2s;
    }
    .app-footer a:hover {
      text-decoration: underline;
      color: var(--accent-hover);
    }

    @media (max-width: 600px) {
      .flex-header { flex-direction: column; text-align: center; }
      .header-text h1 { font-size: 1.8rem; }
      .app-container { padding: 16px 8px; }
      .app-footer { font-size: 0.8rem; }
      .nav-links { width: 100%; justify-content: center; }
    }
  `]
})
export class AppComponent {}
