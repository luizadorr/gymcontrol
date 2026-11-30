import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-screen">
      <div class="hero-side">
        <div class="hero-badge">SISTEMA DE GESTÃO DE ACADEMIAS</div>
        <h1>Gym <span>Control</span></h1>
        <p>Controle de acesso inteligente na catraca, contratos recorrentes e gestão financeira automatizada direto no PostgreSQL.</p>
        <div class="pills">
          <span>Catraca</span>
          <span>Matrículas</span>
          <span>Juros Automáticos</span>
        </div>
      </div>

      <div class="form-side">
        <div class="login-box">
          <h2>Bem-vindo de volta</h2>
          <p class="subtitle">Insira suas credenciais administrativas para continuar</p>

          <div *ngIf="erro" class="alert-error">{{ erro }}</div>

          <form (ngSubmit)="entrar()">
            <div style="margin-bottom: 16px;">
              <label>Usuário</label>
              <input [(ngModel)]="login" name="login" placeholder="admin" required>
            </div>
            <div style="margin-bottom: 22px;">
              <label>Senha</label>
              <input [(ngModel)]="senha" name="senha" type="password" placeholder="••••••" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 15px;">
              Acessar Painel
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-screen { display: grid; grid-template-columns: 1.1fr 1fr; min-height: 100vh; }
    .hero-side {
      background: radial-gradient(circle at top right, #1e293b, #090d16);
      color: #fff;
      padding: 60px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .hero-badge {
      display: inline-block;
      width: fit-content;
      background: rgba(249, 115, 22, 0.18);
      color: #fb923c;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 6px 12px;
      border-radius: 999px;
      margin-bottom: 20px;
    }
    .hero-side h1 { font-size: 48px; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 16px; }
    .hero-side h1 span { color: #f97316; }
    .hero-side p { color: #94a3b8; font-size: 16px; line-height: 1.6; max-width: 460px; margin-bottom: 28px; }
    .pills { display: flex; flex-wrap: wrap; gap: 10px; }
    .pills span { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 6px 14px; border-radius: 8px; font-size: 12px; color: #cbd5e1; font-weight: 600; }
    .form-side { background: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 32px; }
    .login-box { background: #fff; width: 100%; max-width: 400px; padding: 36px; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 20px 35px -10px rgba(15, 23, 42, 0.08); }
    .subtitle { color: #64748b; font-size: 14px; margin: 6px 0 24px; }
    @media (max-width: 860px) { .login-screen { grid-template-columns: 1fr; } .hero-side { display: none; } }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  login = '';
  senha = '';
  erro = '';

  entrar() {
    this.erro = '';
    this.auth.login(this.login, this.senha).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => this.erro = err.error?.erro || 'Usuário ou senha inválidos.'
    });
  }
}
