import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">
          <span class="logo-dot"></span>
          <div>
            <h1>Gym Control</h1>
            <small>Gestão & Catraca</small>
          </div>
        </div>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
          <a routerLink="/catraca" routerLinkActive="active">Catraca</a>
          <a routerLink="/alunos" routerLinkActive="active">Alunos</a>
          <a routerLink="/matriculas" routerLinkActive="active">Matrículas</a>
          <a routerLink="/pagamentos" routerLinkActive="active">Financeiro</a>
          <a routerLink="/cadastros" routerLinkActive="active">Planos & Modalidades</a>
        </nav>
      </aside>
      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .sidebar { width: 245px; background: #1e293b; color: #f8fafc; padding: 24px 16px; flex-shrink: 0; }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; padding: 0 8px; }
    .logo-dot { width: 14px; height: 34px; background: #f97316; border-radius: 4px; }
    .brand h1 { font-size: 20px; font-weight: 800; color: #ffffff; }
    .brand small { color: #94a3b8; font-size: 12px; }
    nav { display: flex; flex-direction: column; gap: 6px; }
    nav a { color: #cbd5e1; text-decoration: none; padding: 11px 14px; border-radius: 8px; font-weight: 500; font-size: 14px; }
    nav a:hover { background: #334155; color: #fff; }
    nav a.active { background: #f97316; color: #fff; font-weight: 700; }
    .content { flex: 1; padding: 28px; max-width: 1280px; }
  `]
})
export class AppComponent {}
