import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-catraca',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2 style="margin-bottom: 20px;">Simulador de Catraca Inteligente</h2>

    <div class="card">
      <div style="display:flex; gap:12px; align-items:flex-end;">
        <div style="flex:1;">
          <label>Selecione o Aluno</label>
          <select [(ngModel)]="alunoSelecionado">
            <option [ngValue]="null">-- Escolha um aluno --</option>
            <option *ngFor="let a of alunos" [ngValue]="a.idAluno">
              {{ a.nome }} (CPF: {{ a.cpf }} - {{ a.status }})
            </option>
          </select>
        </div>
        <button class="btn btn-primary" (click)="passarCatraca()" [disabled]="!alunoSelecionado">
          Passar na Catraca
        </button>
      </div>

      <div *ngIf="resultado" [class]="resultado.liberado ? 'alert-success' : 'alert-error'" style="margin-top:16px; font-size:16px;">
        <strong>{{ resultado.liberado ? 'CATRACA LIBERADA' : 'CATRACA BLOQUEADA' }}:</strong> {{ resultado.motivo }}
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Histórico de Tentativas de Acesso</h3>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Data/Hora</th>
            <th>Aluno</th>
            <th>Decisão</th>
            <th>Motivo Registrado pelo Banco</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of acessos">
            <td>#{{ item.idAcesso }}</td>
            <td>{{ item.dataHora | date:'dd/MM/yyyy HH:mm:ss' }}</td>
            <td>{{ item.aluno?.nome }}</td>
            <td>
              <span class="badge" [ngClass]="item.liberado ? 'badge-green' : 'badge-red'">
                {{ item.liberado ? 'LIBERADO' : 'BLOQUEADO' }}
              </span>
            </td>
            <td>{{ item.motivo }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class CatracaComponent implements OnInit {
  private api = inject(ApiService);
  alunos: any[] = [];
  acessos: any[] = [];
  alunoSelecionado: number | null = null;
  resultado: any = null;

  ngOnInit() {
    this.api.getAlunos().subscribe(res => this.alunos = res);
    this.carregarAcessos();
  }

  carregarAcessos() {
    this.api.getAcessos().subscribe(res => this.acessos = res);
  }

  passarCatraca() {
    if (!this.alunoSelecionado) return;
    this.api.registrarAcesso(this.alunoSelecionado).subscribe(res => {
      this.resultado = res;
      this.carregarAcessos();
    });
  }
}
