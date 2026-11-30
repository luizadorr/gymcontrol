import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-pagamentos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2 style="margin-bottom: 20px;">Controle Financeiro e Encargos </h2>

    <div class="card">
      <div class="grid-4" style="align-items: end;">
        <div>
          <label>Filtrar por Mês</label>
          <input type="month" [(ngModel)]="filtroMes">
        </div>
        <div>
          <label>Filtrar por Aluno</label>
          <select [(ngModel)]="filtroAluno">
            <option [ngValue]="null">Todos os Alunos</option>
            <option *ngFor="let a of alunos" [ngValue]="a.idAluno">{{ a.nome }}</option>
          </select>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-dark" (click)="limparFiltros()">Limpar</button>
          <button class="btn btn-primary" (click)="exportarPdf()">Exportar PDF</button>
        </div>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Aluno</th>
            <th>Parcela</th>
            <th>Vencimento</th>
            <th>Valor Original</th>
            <th>Valor Atualizado (Multa + Juros)</th>
            <th>Status</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of listaFiltrada">
            <td>{{ item.pagamento.matricula?.aluno?.nome }}</td>
            <td>{{ item.pagamento.numeroParcela }}/{{ item.pagamento.matricula?.plano?.duracaoMeses }}</td>
            <td>{{ item.pagamento.dataVencimento | date:'dd/MM/yyyy' }}</td>
            <td>R$ {{ item.pagamento.valor | number:'1.2-2' }}</td>
            <td>
              <strong [style.color]="item.valorAtualizado > item.pagamento.valor ? '#ef4444' : '#1e293b'">
                R$ {{ item.valorAtualizado | number:'1.2-2' }}
              </strong>
            </td>
            <td>
              <span class="badge" [ngClass]="{
                'badge-green': item.pagamento.status === 'PAGO',
                'badge-red': item.pagamento.status === 'ATRASADO',
                'badge-amber': item.pagamento.status === 'PENDENTE'
              }">
                {{ item.pagamento.status }}
              </span>
            </td>
            <td>
              <button *ngIf="item.pagamento.status !== 'PAGO'" class="btn btn-success btn-sm" (click)="pagar(item.pagamento.idPagamento)">
                Dar Baixa
              </button>
              <span *ngIf="item.pagamento.status === 'PAGO'" style="font-size:12px; color:#64748b;">
                Pago em {{ item.pagamento.dataPagamento | date:'dd/MM/yyyy' }} ({{ item.pagamento.formaPagamento }})
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class PagamentosComponent implements OnInit {
  private api = inject(ApiService);
  lista: any[] = [];
  alunos: any[] = [];
  filtroMes = '';
  filtroAluno: number | null = null;
  formaPagamento = 'PIX';

  ngOnInit() {
    this.api.getAlunos().subscribe(res => this.alunos = res);
    this.carregar();
  }

  carregar() {
    this.api.getPagamentos().subscribe(res => this.lista = res);
  }

  get listaFiltrada() {
    return this.lista.filter(item => {
      const okAluno = !this.filtroAluno || item.pagamento.matricula?.aluno?.idAluno === this.filtroAluno;
      const okMes = !this.filtroMes || item.pagamento.dataVencimento?.startsWith(this.filtroMes);
      return okAluno && okMes;
    });
  }

  limparFiltros() {
    this.filtroMes = '';
    this.filtroAluno = null;
  }

  pagar(id: number) {
    this.api.darBaixaPagamento(id, this.formaPagamento).subscribe(() => this.carregar());
  }

  exportarPdf() {
    this.api.baixarRelatorioPdf(this.filtroMes, this.filtroAluno).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio-financeiro-${this.filtroMes || 'geral'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}