import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { CatracaComponent } from './pages/catraca.component';
import { AlunosComponent } from './pages/alunos.component';
import { MatriculasComponent } from './pages/matriculas.component';
import { PagamentosComponent } from './pages/pagamentos.component';
import { CadastrosComponent } from './pages/cadastros.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'catraca', component: CatracaComponent },
  { path: 'alunos', component: AlunosComponent },
  { path: 'matriculas', component: MatriculasComponent },
  { path: 'pagamentos', component: PagamentosComponent },
  { path: 'cadastros', component: CadastrosComponent },
  { path: '**', redirectTo: '' }
];
