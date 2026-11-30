import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 22px;">
      <div>
        <h2>Visão Geral da Academia</h2>
        <p style="color:#64748b; font-size:14px;">Indicadores financeiros e controle de acesso em tempo real</p>
      </div>
    </div>

    <div class="grid-4" *ngIf="dados">
      <div class="card kpi-card" style="border-top-color:#3b82f6;">
        <label>Alunos Ativos</label>
        <h2 style="font-size:32px; margin:8px 0 4px;">{{ dados.alunosAtivos }}</h2>
        <small style="color:#64748b;">Cadastros habilitados no sistema</small>
      </div>

      <div class="card kpi-card" style="border-top-color:#f97316;">
        <label>Matrículas Ativas</label>
        <h2 style="font-size:32px; margin:8px 0 4px;">{{ dados.matriculasAtivas }}</h2>
        <small style="color:#64748b;">Contratos vigentes</small>
      </div>

      <div class="card kpi-card" style="border-top-color:#10b981;">
        <label>Receita no Mês</label>
        <h2 style="font-size:32px; margin:8px 0 4px; color:#10b981;">R$ {{ dados.receitaRecebidaMes | number:'1.2-2' }}</h2>
        <small style="color:#64748b;">Parcelas liquidadas no período</small>
      </div>

      <div class="card kpi-card" style="border-top-color:#ef4444;">
        <label>Inadimplência (&gt; 5 dias)</label>
        <h2 style="font-size:32px; margin:8px 0 4px; color:#ef4444;">{{ dados.parcelasInadimplentes }}</h2>
        <small style="color:#64748b;">Bloqueados na catraca </small>
      </div>
    </div>

    <div class="card" *ngIf="dados">
      <h3 style="margin-bottom: 16px;">Últimos Registros da Catraca</h3>
      <table>
        <thead>
          <tr>
            <th>Data / Hora</th>
            <th>Aluno</th>
            <th>Decisão</th>
            <th>Motivo Registrado</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let a of dados.ultimosAcessos">
            <td>{{ a.dataHora | date:'dd/MM/yyyy HH:mm:ss' }}</td>
            <td><strong>{{ a.aluno?.nome }}</strong></td>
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
