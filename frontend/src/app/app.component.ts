import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <ng-container *ngIf="auth.isAuthenticated(); else telaLogin">
      <div class="layout">
        <aside class="sidebar">
          <div class="brand">
            <div class="logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M6.5 6.5h11M6.5 17.5h11M4 9v6M20 9v6M2 10.5v3M22 10.5v3M12 6.5v11"/>
              </svg>
            </div>
            <div>
              <h1>Gym Control</h1>
              <small>Gestão & Catraca</small>
            </div>
          </div>

          <nav>
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              <span>📊</span> Dashboard
            </a>
            <a routerLink="/catraca" routerLinkActive="active">
              <span>🚪</span> Catraca
            </a>
            <a routerLink="/alunos" routerLinkActive="active">
              <span>👥</span> Alunos
            </a>
            <a routerLink="/matriculas" routerLinkActive="active">
              <span>📝</span> Matrículas
            </a>
            <a routerLink="/pagamentos" routerLinkActive="active">
              <span>💳</span> Financeiro
            </a>
            <a routerLink="/cadastros" routerLinkActive="active">
              <span>🏋️</span> Planos & Modalidades
            </a>
            <a routerLink="/perfil" routerLinkActive="active">
              <span>⚙️</span> Meu Perfil
            </a>
          </nav>

          <div class="user-footer">
            <a routerLink="/perfil" class="user-info" style="text-decoration:none;">
              <div class="avatar">{{ (auth.getUsuario()?.nome || 'A')[0] | uppercase }}</div>
              <div>
                <strong>{{ auth.getUsuario()?.nome }}</strong>
                <small>{{ auth.getUsuario()?.perfil }}</small>
              </div>
            </a>
            <button class="btn-logout" (click)="auth.logout()">Sair</button>
          </div>
        </aside>

        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </ng-container>
    <ng-template #telaLogin>
      <router-outlet></router-outlet>
    </ng-template>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .sidebar {
      width: 265px;
      background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
      color: #f8fafc;
      padding: 24px 16px;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; padding: 0 8px; }
    .logo-icon {
      width: 40px; height: 40px; border-radius: 12px;
      background: linear-gradient(135deg, #f97316, #ea580c);
      display: flex; align-items: center; justify-content: center; color: #fff;
    }
    .brand h1 { font-size: 19px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em; }
    .brand small { color: #94a3b8; font-size: 12px; }
    nav { display: flex; flex-direction: column; gap: 6px; flex: 1; }
    nav a {
      display: flex; align-items: center; gap: 10px;
      color: #cbd5e1; text-decoration: none; padding: 12px 14px;
      border-radius: 12px; font-weight: 600; font-size: 14px; transition: all 0.15s;
    }
    nav a:hover { background: rgba(255,255,255,0.07); color: #fff; }
    nav a.active {
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff; box-shadow: 0 6px 16px rgba(249, 115, 22, 0.3);
    }
    .user-footer {
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 16px;
      margin-top: 16px;
    }
    .user-info { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; padding: 0 4px; }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%; background: #334155;
      display: flex; align-items: center; justify-content: center; font-weight: 800; color: #fb923c;
    }
    .user-info strong { display: block; font-size: 13px; color: #f8fafc; }
    .user-info small { color: #94a3b8; font-size: 11px; }
    .btn-logout {
      width: 100%; padding: 9px; border-radius: 10px; border: 1px solid rgba(239,68,68,0.4);
      background: rgba(239,68,68,0.12); color: #fca5a5; font-weight: 700; cursor: pointer;
    }
    .btn-logout:hover { background: #ef4444; color: #fff; }
    .content { flex: 1; padding: 32px; max-width: 1320px; }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
}
