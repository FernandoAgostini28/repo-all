import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';
import { HelloComponent } from './hello/hello.component';

import { ListagemCardsPratosComponent } from './components/listagem-cards-pratos/listagem-cards-pratos.component';
import { CarrosselPratosAlemaesComponent } from './components/carrossel-pratos-alemaes/carrossel-pratos-alemaes.component';

@NgModule({
  declarations: [
    AppComponent,
    HelloComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    ListagemCardsPratosComponent,
    CarrosselPratosAlemaesComponent
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
