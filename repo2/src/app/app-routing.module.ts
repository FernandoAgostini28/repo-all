import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PratosAlemaesComponent } from './admin/pratos-alemaes/pratos-alemaes.component';
import { HelloComponent } from './hello/hello.component';

const routes: Routes = [
    { path: 'admin/pratos-alemaes', component: PratosAlemaesComponent },
    { path: 'hello', component: HelloComponent },
    { path: '', redirectTo: 'admin/pratos-alemaes', pathMatch: 'full' }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
