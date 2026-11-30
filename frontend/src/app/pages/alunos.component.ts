import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-alunos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2 style="margin-bottom: 20px;">Gestão de Alunos (RN05 - Histórico Preservado)</h2>

    <div *ngIf="erro" class="alert-error">{{ erro }}</div>
    <div *ngIf="sucesso" class="alert-success">{{ sucesso }}</div>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Novo Aluno</h3>
      <div class="grid-3">
        <div>
          <label>Nome Completo</label>
          <input [(ngModel)]="novo.nome" placeholder="Ex: João Silva">
        </div>
        <div>
          <label>CPF (11 dígitos)</label>
          <input [(ngModel)]="novo.cpf" maxlength="11" placeholder="12345678901">
        </div>
        <div>
          <label>E-mail</label>
          <input [(ngModel)]="novo.email" type="email" placeholder="joao@email.com">
        </div>
        <div>
          <label>Telefone</label>
          <input [(ngModel)]="novo.telefone" placeholder="71999998888">
        </div>
        <div>
          <label>Data de Nascimento</label>
          <input [(ngModel)]="novo.dataNascimento" type="date">
        </div>
        <div style="display:flex; align-items:flex-end;">
          <button class="btn btn-primary" (click)="salvar()">Cadastrar Aluno</button>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Alunos Cadastrados</h3>
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>CPF</th>
            <th>E-mail</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let a of alunos">
            <td>{{ a.nome }}</td>
            <td>{{ a.cpf }}</td>
            <td>{{ a.email }}</td>
            <td>
              <span class="badge" [ngClass]="a.status === 'ATIVO' ? 'badge-green' : 'badge-gray'">
                {{ a.status }}
              </span>
            </td>
            <td style="display:flex; gap:8px;">
              <button class="btn btn-dark btn-sm" (click)="alternarStatus(a)">
                {{ a.status === 'ATIVO' ? 'Inativar' : 'Reativar' }}
              </button>
              <button class="btn btn-danger btn-sm" (click)="excluir(a.idAluno)" title="Testa RN05 ON DELETE RESTRICT">
                Excluir
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class AlunosComponent implements OnInit {
  private api = inject(ApiService);
  alunos: any[] = [];
  novo = { nome: '', cpf: '', email: '', telefone: '', dataNascimento: '2000-01-01' };
  erro = '';
  sucesso = '';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.api.getAlunos().subscribe(res => this.alunos = res);
  }

  salvar() {
    this.erro = '';
    this.sucesso = '';
    this.api.criarAluno(this.novo).subscribe({
      next: () => {
        this.sucesso = 'Aluno cadastrado com sucesso!';
        this.novo = { nome: '', cpf: '', email: '', telefone: '', dataNascimento: '2000-01-01' };
        this.carregar();
      },
      error: (err) => this.erro = err.error?.erro || 'Erro ao cadastrar aluno.'
    });
  }

  alternarStatus(a: any) {
    const novoStatus = a.status === 'ATIVO' ? 'INATIVO' : 'ATIVO';
    this.api.alterarStatusAluno(a.idAluno, novoStatus).subscribe(() => this.carregar());
  }

  excluir(id: number) {
    this.erro = '';
    this.sucesso = '';
    this.api.excluirAluno(id).subscribe({
      next: () => {
        this.sucesso = 'Aluno excluído (não possuía matrículas).';
        this.carregar();
      },
      error: (err) => this.erro = err.error?.erro || 'Não foi possível excluir.'
    });
  }
}
