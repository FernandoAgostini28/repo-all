import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dish } from '../../services/german-dishes.service';

@Component({
    selector: 'app-listagem-cards-pratos',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="grid-container">
      <div *ngFor="let dish of dishes" class="dish-card">
        <div class="card-content">
          <div class="card-header">
            <h3>{{ dish.nome_do_prato }}</h3>
            <span class="id">#{{ dish.id }}</span>
          </div>
          <div class="price">{{ dish.preco | currency:'EUR' }}</div>
          <div class="ingredients">
            <h4>Ingredientes:</h4>
            <ul>
              <li *ngFor="let ing of dish.ingredientes_principais">{{ ing }}</li>
            </ul>
          </div>
          <div class="footer">
            <span class="badge" [class.vegan]="dish.is_vegano">
              {{ dish.is_vegano ? '🌱 Vegano' : '🥩 Carne' }}
            </span>
            <button class="action-btn">Ver Detalhes</button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .grid-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 2.5rem;
      padding: 3rem 0;
    }
    .dish-card {
      background: #1e1e1e;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid #333;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      position: relative;
    }
    .dish-card:hover {
      transform: scale(1.03);
      border-color: #ffcc00;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
    }
    .card-content {
      padding: 2.5rem;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    h3 {
      font-size: 1.6rem;
      font-weight: 700;
      color: #fff;
      margin: 0;
      max-width: 80%;
    }
    .id {
      color: #777;
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 1px;
    }
    .price {
      font-size: 1.8rem;
      font-weight: 800;
      color: #ffcc00;
      margin-bottom: 2rem;
    }
    .ingredients {
      flex-grow: 1;
      margin-bottom: 2rem;
    }
    h4 {
      color: #aaa;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 0.8rem;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    li {
      background: #2a2a2a;
      padding: 0.3rem 0.8rem;
      border-radius: 6px;
      font-size: 0.85rem;
      color: #ccc;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 1.5rem;
      border-top: 1px solid #333;
    }
    .badge {
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.4rem 1rem;
      border-radius: 30px;
      background: #333;
      color: #aaa;
    }
    .badge.vegan {
      background: rgba(76, 175, 80, 0.15);
      color: #4caf50;
      border: 1px solid rgba(76, 175, 80, 0.3);
    }
    .action-btn {
      background: #ffcc00;
      color: #000;
      border: none;
      padding: 0.8rem 1.5rem;
      border-radius: 12px;
      font-weight: 700;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.3s;
    }
    .action-btn:hover {
      background: #fff;
      transform: translateX(5px);
    }
  `]
})
export class ListagemCardsPratosComponent {
    @Input() dishes: Dish[] = [];
}
