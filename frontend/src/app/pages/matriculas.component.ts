import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-matriculas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2 style="margin-bottom: 20px;">Matrículas e Contratos (RN02, RN03 e RN06)</h2>

    <div *ngIf="erro" class="alert-error">{{ erro }}</div>
    <div *ngIf="sucesso" class="alert-success">{{ sucesso }}</div>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Nova Matrícula (via <code>sp_realizar_matricula</code>)</h3>
      <div class="grid-4">
        <div>
          <label>Aluno</label>
          <select [(ngModel)]="form.idAluno">
            <option [ngValue]="null">-- Selecione --</option>
            <option *ngFor="let a of alunos" [ngValue]="a.idAluno">{{ a.nome }} ({{ a.status }})</option>
          </select>
        </div>
        <div>
          <label>Plano</label>
          <select [(ngModel)]="form.idPlano" (change)="atualizarPlanoSelecionado()">
            <option [ngValue]="null">-- Selecione --</option>
            <option *ngFor="let p of planos" [ngValue]="p.idPlano">
              {{ p.nome }} - R$ {{ p.valorMensal }} ({{ p.duracaoMeses }}m)
            </option>
          </select>
        </div>
        <div>
          <label>Desconto (%) <span *ngIf="planoAtual">- Máx: {{ planoAtual.descontoMaximo }}%</span></label>
          <input type="number" [(ngModel)]="form.descontoPercentual" min="0" max="30">
        </div>
        <div style="display:flex; align-items:flex-end;">
          <button class="btn btn-primary" (click)="matricular()">Confirmar Matrícula</button>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Contratos Registrados</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Aluno</th>
            <th>Plano</th>
            <th>Vigência</th>
            <th>Valor Mensal</th>
            <th>Desconto</th>
            <th>Status</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let m of matriculas">
            <td>{{ m.idMatricula }}</td>
            <td>{{ m.aluno?.nome }}</td>
            <td>{{ m.plano?.nome }}</td>
            <td>{{ m.dataInicio | date:'dd/MM/yyyy' }} até {{ m.dataFim | date:'dd/MM/yyyy' }}</td>
            <td>R$ {{ m.valorMensalContratado | number:'1.2-2' }}</td>
            <td>{{ m.descontoPercentual }}%</td>
            <td>
              <span class="badge" [ngClass]="m.status === 'ATIVA' ? 'badge-green' : 'badge-gray'">
                {{ m.status }}
              </span>
            </td>
            <td>
              <button *ngIf="m.status === 'ATIVA'" class="btn btn-dark btn-sm" (click)="encerrar(m.idMatricula)">
                Encerrar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class MatriculasComponent implements OnInit {
  private api = inject(ApiService);
  alunos: any[] = [];
  planos: any[] = [];
  matriculas: any[] = [];
  planoAtual: any = null;
  form = { idAluno: null, idPlano: null, descontoPercentual: 0 };
  erro = '';
  sucesso = '';

  ngOnInit() {
    this.api.getAlunos().subscribe(res => this.alunos = res);
    this.api.getPlanos().subscribe(res => this.planos = res);
    this.carregar();
  }

  carregar() {
    this.api.getMatriculas().subscribe(res => this.matriculas = res);
  }

  atualizarPlanoSelecionado() {
    this.planoAtual = this.planos.find(p => p.idPlano === this.form.idPlano) || null;
  }

  matricular() {
    this.erro = '';
    this.sucesso = '';
    this.api.realizarMatricula(this.form).subscribe({
      next: (res) => {
        this.sucesso = res.mensagem;
        this.carregar();
      },
      error: (err) => this.erro = err.error?.erro || 'Erro ao realizar matrícula.'
    });
  }

  encerrar(id: number) {
    this.api.encerrarMatricula(id).subscribe(() => this.carregar());
  }
}
