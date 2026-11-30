import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-pagamentos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2 style="margin-bottom: 20px;">Controle Financeiro e Encargos (RN04 - <code>fn_valor_atualizado</code>)</h2>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3>Parcelas Geradas</h3>
        <div style="width:220px;">
          <label>Forma de Pagamento na Baixa</label>
          <select [(ngModel)]="formaPagamento">
            <option value="PIX">PIX</option>
            <option value="CARTAO_CREDITO">Cartão de Crédito</option>
            <option value="CARTAO_DEBITO">Cartão de Débito</option>
            <option value="DINHEIRO">Dinheiro</option>
            <option value="BOLETO">Boleto</option>
          </select>
        </div>
      </div>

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
          <tr *ngFor="let item of lista">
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
  formaPagamento = 'PIX';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.api.getPagamentos().subscribe(res => this.lista = res);
  }

  pagar(id: number) {
    this.api.darBaixaPagamento(id, this.formaPagamento).subscribe(() => this.carregar());
  }
}
