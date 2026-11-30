import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 style="margin-bottom: 20px;">Visão Geral da Academia</h2>

    <div class="grid-4" *ngIf="dados">
      <div class="card">
        <small style="color:#64748b; font-weight:600;">ALUNOS ATIVOS</small>
        <h2 style="font-size:28px; margin-top:6px;">{{ dados.alunosAtivos }}</h2>
      </div>
      <div class="card">
        <small style="color:#64748b; font-weight:600;">MATRÍCULAS ATIVAS</small>
        <h2 style="font-size:28px; margin-top:6px;">{{ dados.matriculasAtivas }}</h2>
      </div>
      <div class="card">
        <small style="color:#64748b; font-weight:600;">RECEITA NO MÊS</small>
        <h2 style="font-size:28px; margin-top:6px; color:#10b981;">R$ {{ dados.receitaRecebidaMes | number:'1.2-2' }}</h2>
      </div>
      <div class="card">
        <small style="color:#64748b; font-weight:600;">PARCELAS ATRASADAS (> 5 DIAS)</small>
        <h2 style="font-size:28px; margin-top:6px; color:#ef4444;">{{ dados.parcelasInadimplentes }}</h2>
      </div>
    </div>

    <div class="card" *ngIf="dados">
      <h3 style="margin-bottom: 14px;">Últimos Registros da Catraca</h3>
      <table>
        <thead>
          <tr>
            <th>Data/Hora</th>
            <th>Aluno</th>
            <th>Status</th>
            <th>Motivo</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let a of dados.ultimosAcessos">
            <td>{{ a.dataHora | date:'dd/MM/yyyy HH:mm:ss' }}</td>
            <td>{{ a.aluno?.nome }}</td>
            <td>
              <span class="badge" [ngClass]="a.liberado ? 'badge-green' : 'badge-red'">
                {{ a.liberado ? 'LIBERADO' : 'BLOQUEADO' }}
              </span>
            </td>
            <td>{{ a.motivo }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  dados: any;

  ngOnInit() {
    this.api.getDashboard().subscribe(res => this.dados = res);
  }
}
