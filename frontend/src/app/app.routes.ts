import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login.component';
import { DashboardComponent } from './pages/dashboard.component';
import { CatracaComponent } from './pages/catraca.component';
import { AlunosComponent } from './pages/alunos.component';
import { MatriculasComponent } from './pages/matriculas.component';
import { PagamentosComponent } from './pages/pagamentos.component';
import { CadastrosComponent } from './pages/cadastros.component';
import { PerfilComponent } from './pages/perfil.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'catraca', component: CatracaComponent, canActivate: [authGuard] },
  { path: 'alunos', component: AlunosComponent, canActivate: [authGuard] },
  { path: 'matriculas', component: MatriculasComponent, canActivate: [authGuard] },
  { path: 'pagamentos', component: PagamentosComponent, canActivate: [authGuard] },
  { path: 'cadastros', component: CadastrosComponent, canActivate: [authGuard] },
  { path: 'perfil', component: PerfilComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
