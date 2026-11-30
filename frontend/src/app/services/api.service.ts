import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = '/api';

  getDashboard(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard`);
  }

  getAlunos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/alunos`);
  }

  criarAluno(aluno: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/alunos`, aluno);
  }

  alterarStatusAluno(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/alunos/${id}/status?status=${status}`, {});
  }

  excluirAluno(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/alunos/${id}`);
  }

  getPlanos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/planos`);
  }

  criarPlano(plano: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/planos`, plano);
  }

  getModalidades(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/modalidades`);
  }

  getInstrutores(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/instrutores`);
  }

  criarInstrutor(instrutor: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/instrutores`, instrutor);
  }

  getMatriculas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/matriculas`);
  }

  realizarMatricula(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/matriculas`, payload);
  }

  encerrarMatricula(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/matriculas/${id}/encerrar`, {});
  }

  getPagamentos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/pagamentos`);
  }

  darBaixaPagamento(id: number, formaPagamento: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/pagamentos/${id}/pagar`, { formaPagamento });
  }

  getAcessos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/acessos`);
  }

  registrarAcesso(idAluno: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/acessos/registrar/${idAluno}`, {});
  }

  baixarRelatorioPdf(mes?: string, idAluno?: number | null): Observable<Blob> {
    const params = new URLSearchParams();
    if (mes) params.set('mes', mes);
    if (idAluno) params.set('idAluno', idAluno.toString());
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.http.get(`${this.baseUrl}/pagamentos/relatorio-pdf${qs}`, { responseType: 'blob' });
  }
}
