import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly STORAGE_KEY = 'gym_control_user';

  login(login: string, senha: string): Observable<any> {
    return this.http.post('/api/auth/login', { login, senha }).pipe(
      tap((res) => localStorage.setItem(this.STORAGE_KEY, JSON.stringify(res)))
    );
  }

  atualizarPerfil(idUsuario: number, payload: any): Observable<any> {
    return this.http.put(`/api/usuarios/${idUsuario}`, payload).pipe(
      tap((res) => {
        const atual = this.getUsuario() || {};
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify({ ...atual, ...res }));
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.STORAGE_KEY);
  }

  getUsuario(): any {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}
