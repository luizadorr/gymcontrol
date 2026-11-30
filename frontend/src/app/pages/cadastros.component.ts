import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-cadastros',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 style="margin-bottom: 20px;">Planos, Modalidades e Instrutores</h2>

    <div class="card">
      <h3 style="margin-bottom: 14px;">Planos Disponíveis</h3>
      <table>
        <thead>
          <tr>
            <th>Plano</th>
            <th>Duração</th>
            <th>Valor Mensal</th>
            <th>Desconto Máx.</th>
            <th>Modalidades Inclusas (N:N)</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of planos">
            <td><strong>{{ p.nome }}</strong></td>
            <td>{{ p.duracaoMeses }} mês(es)</td>
            <td>R$ {{ p.valorMensal | number:'1.2-2' }}</td>
            <td>{{ p.descontoMaximo }}%</td>
            <td>
              <span *ngFor="let m of p.modalidades" class="badge badge-amber" style="margin-right:4px;">
                {{ m.nome }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom: 14px;">Modalidades</h3>
        <table>
          <thead>
            <tr>
              <th>Modalidade</th>
              <th>Instrutor Responsável</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let m of modalidades">
              <td>{{ m.nome }}</td>
              <td>{{ m.instrutor?.nome }} ({{ m.instrutor?.cref }})</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3 style="margin-bottom: 14px;">Instrutores</h3>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CREF</th>
              <th>Especialidade</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let i of instrutores">
              <td>{{ i.nome }}</td>
              <td>{{ i.cref }}</td>
              <td>{{ i.especialidade }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class CadastrosComponent implements OnInit {
  private api = inject(ApiService);
  planos: any[] = [];
  modalidades: any[] = [];
  instrutores: any[] = [];

  ngOnInit() {
    this.api.getPlanos().subscribe(res => this.planos = res);
    this.api.getModalidades().subscribe(res => this.modalidades = res);
    this.api.getInstrutores().subscribe(res => this.instrutores = res);
  }
}
