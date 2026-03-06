import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GermanDishesService, Dish } from '../../services/german-dishes.service';
import { CarrosselPratosAlemaesComponent } from '../../components/carrossel-pratos-alemaes/carrossel-pratos-alemaes.component';
import { ListagemCardsPratosComponent } from '../../components/listagem-cards-pratos/listagem-cards-pratos.component';

@Component({
    selector: 'app-pratos-alemaes',
    standalone: true,
    imports: [CommonModule, CarrosselPratosAlemaesComponent, ListagemCardsPratosComponent],
    template: `
    <div class="admin-container">
      <header>
        <div class="logo">Kanzler's Kitchen Admin</div>
        <nav>
          <a href="#">Dashboard</a>
          <a href="#" class="active">Pratos Alemães</a>
          <a href="#">Configurações</a>
        </nav>
      </header>

      <main>
        <div class="header-section">
          <h1>Gestão de Pratos Alemães</h1>
          <button class="add-btn">+ Adicionar Prato</button>
        </div>

        <!-- Carrossel no topo para Destaques (3 primeiros pratos como exemplo) -->
        <app-carrossel-pratos-alemaes [dishes]="featuredDishes"></app-carrossel-pratos-alemaes>

        <!-- Listagem Completa -->
        <div class="list-section">
          <div class="list-title">
            <h2>Todos os Pratos</h2>
            <span class="count">{{ dishes.length }} itens encontrados</span>
          </div>
          <app-listagem-cards-pratos [dishes]="dishes"></app-listagem-cards-pratos>
        </div>
      </main>
    </div>
  `,
    styles: [`
    .admin-container {
      min-height: 100vh;
      background: #0f0f0f;
      color: #fff;
      font-family: 'Inter', sans-serif;
    }
    header {
      padding: 1.5rem 4rem;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(20px);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .logo {
      font-size: 1.4rem;
      font-weight: 900;
      letter-spacing: -1px;
      background: linear-gradient(90deg, #ffcc00, #ff0000);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    nav a {
      color: #888;
      text-decoration: none;
      margin-left: 2rem;
      font-size: 0.9rem;
      font-weight: 500;
      transition: color 0.3s;
    }
    nav a.active, nav a:hover {
      color: #fff;
    }
    main {
      max-width: 1400px;
      margin: 0 auto;
      padding: 4rem 2rem;
    }
    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4rem;
    }
    h1 {
      font-size: 3.5rem;
      font-weight: 800;
      margin: 0;
      letter-spacing: -2px;
    }
    .add-btn {
      background: #fff;
      color: #000;
      border: none;
      padding: 1rem 2rem;
      border-radius: 50px;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      box-shadow: 0 10px 30px rgba(255,255,255,0.1);
      transition: all 0.3s;
    }
    .add-btn:hover {
      transform: scale(1.05);
      background: #ffcc00;
    }
    .list-section {
      margin-top: 6rem;
      padding-top: 4rem;
      border-top: 1px solid rgba(255,255,255,0.05);
    }
    .list-title {
      display: flex;
      align-items: baseline;
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    .list-title h2 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0;
    }
    .count {
      color: #666;
      font-size: 1rem;
    }
  `]
})
export class PratosAlemaesComponent implements OnInit {
    dishes: Dish[] = [];
    featuredDishes: Dish[] = [];

    constructor(private dishesService: GermanDishesService) { }

    ngOnInit(): void {
        this.dishesService.getDishes().subscribe(data => {
            this.dishes = data;
            // Define Featured Dishes por id ou aleatório, aqui pegaremos os 5 primeiros
            this.featuredDishes = data.slice(0, 5);
        });
    }
}
