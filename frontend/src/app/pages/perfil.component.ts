import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="margin-bottom: 22px;">
      <h2>Meu Perfil</h2>
      <p style="color:#64748b; font-size:14px;">Gerencie suas informações de acesso ao Gym Control</p>
    </div>

    <div *ngIf="erro" class="alert-error">{{ erro }}</div>
    <div *ngIf="sucesso" class="alert-success">{{ sucesso }}</div>

    <div class="card" style="max-width: 640px;">
      <div style="display:flex; align-items:center; gap:16px; margin-bottom:24px; padding-bottom:18px; border-bottom:1px solid #e2e8f0;">
        <div class="profile-avatar">{{ (form.nome || 'U')[0] | uppercase }}</div>
        <div>
          <h3 style="font-size:18px;">{{ form.nome }}</h3>
          <span class="badge badge-amber">{{ perfil }}</span>
        </div>
      </div>

      <form (ngSubmit)="salvar()">
        <div class="grid-2" style="margin-bottom: 16px;">
          <div>
            <label>Nome Completo</label>
            <input [(ngModel)]="form.nome" name="nome" required>
          </div>
          <div>
            <label>Usuário (Login)</label>
            <input [(ngModel)]="form.login" name="login" required>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom: 16px;">
          <div>
            <label>Nova Senha (opcional)</label>
            <input [(ngModel)]="form.novaSenha" name="novaSenha" type="password" placeholder="Deixe em branco para manter">
          </div>
          <div>
            <label>Confirmar Nova Senha</label>
            <input [(ngModel)]="form.confirmarSenha" name="confirmarSenha" type="password" placeholder="Repita a nova senha">
          </div>
        </div>

        <div style="margin-bottom: 22px; padding-top: 12px; border-top: 1px dashed #cbd5e1;">
          <label>Senha Atual (obrigatória para confirmar alterações)</label>
          <input [(ngModel)]="form.senhaAtual" name="senhaAtual" type="password" placeholder="Digite sua senha atual" required>
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="salvando">
          {{ salvando ? 'Salvando...' : 'Salvar Alterações' }}
        </button>
      </form>
    </div>
  `,
  styles: [`
    .profile-avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      font-size: 22px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class PerfilComponent implements OnInit {
  private auth = inject(AuthService);

  idUsuario!: number;
  perfil = 'ADMIN';
  salvando = false;
  erro = '';
  sucesso = '';

  form = {
    nome: '',
    login: '',
    novaSenha: '',
    confirmarSenha: '',
    senhaAtual: ''
  };

  ngOnInit() {
    const user = this.auth.getUsuario();
    if (user) {
      this.idUsuario = user.idUsuario;
      this.perfil = user.perfil || 'ADMIN';
      this.form.nome = user.nome || '';
      this.form.login = user.login || '';
    }
  }

  salvar() {
    this.erro = '';
    this.sucesso = '';

    if (!this.idUsuario) {
      this.erro = 'Sessão desatualizada. Faça logout e entre novamente para carregar seu ID.';
      return;
    }

    if (this.form.novaSenha && this.form.novaSenha !== this.form.confirmarSenha) {
      this.erro = 'A nova senha e a confirmação não coincidem.';
      return;
    }

    this.salvando = true;
    this.auth.atualizarPerfil(this.idUsuario, {
      nome: this.form.nome,
      login: this.form.login,
      novaSenha: this.form.novaSenha,
      senhaAtual: this.form.senhaAtual
    }).subscribe({
      next: () => {
        this.salvando = false;
        this.sucesso = 'Perfil atualizado com sucesso!';
        this.form.novaSenha = '';
        this.form.confirmarSenha = '';
        this.form.senhaAtual = '';
      },
      error: (err) => {
        this.salvando = false;
        this.erro = err.error?.erro || err.error?.message || 'Não foi possível atualizar o perfil.';
      }
    });
  }
}
