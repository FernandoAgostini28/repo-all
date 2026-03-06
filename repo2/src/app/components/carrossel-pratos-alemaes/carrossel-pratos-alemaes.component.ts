import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dish } from '../../services/german-dishes.service';

@Component({
    selector: 'app-carrossel-pratos-alemaes',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="carousel-container">
      <div class="carousel-header">
        <h2>Destaques Alemães</h2>
        <div class="carousel-nav">
          <button (click)="prev()" [disabled]="currentIndex === 0">←</button>
          <button (click)="next()" [disabled]="currentIndex >= dishes.length - 1">→</button>
        </div>
      </div>
      <div class="carousel-track" [style.transform]="getTransform()">
        <div *ngFor="let dish of dishes" class="carousel-item">
          <div class="dish-badge" *ngIf="dish.is_vegano">🌱 Vegano</div>
          <h3>{{ dish.nome_do_prato }}</h3>
          <p class="price">{{ dish.preco | currency:'EUR' }}</p>
          <div class="ingredients">
            <span *ngFor="let ing of dish.ingredientes_principais">{{ ing }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .carousel-container {
      width: 100%;
      overflow: hidden;
      padding: 2rem 0;
      color: #fff;
    }
    .carousel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 0 1rem;
    }
    .carousel-header h2 {
      font-size: 2.5rem;
      font-weight: 800;
      background: linear-gradient(90deg, #ffcc00, #ff0000);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
    }
    .carousel-nav button {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff;
      padding: 0.8rem 1.2rem;
      border-radius: 50%;
      cursor: pointer;
      margin-left: 0.5rem;
      transition: all 0.3s;
    }
    .carousel-nav button:hover:not(:disabled) {
      background: #ffcc00;
      color: #000;
      border-color: #ffcc00;
    }
    .carousel-nav button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .carousel-track {
      display: flex;
      transition: transform 0.6s cubic-bezier(0, 0, 0.2, 1);
      padding: 0 1rem;
    }
    .carousel-item {
      min-width: 350px;
      height: 450px;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      margin-right: 2rem;
      padding: 3rem;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      position: relative;
      transition: all 0.3s;
    }
    .carousel-item:hover {
      background: rgba(255, 255, 255, 0.08);
      transform: translateY(-10px);
      border-color: rgba(255, 204, 0, 0.5);
    }
    .dish-badge {
      position: absolute;
      top: 2rem;
      right: 2rem;
      background: #4caf50;
      color: #fff;
      padding: 0.4rem 1rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    h3 {
      font-size: 2rem;
      margin: 0 0 1rem 0;
    }
    .price {
      font-size: 1.5rem;
      color: #ffcc00;
      font-weight: 700;
      margin-bottom: 2rem;
    }
    .ingredients {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .ingredients span {
      background: rgba(255, 255, 255, 0.1);
      padding: 0.3rem 0.8rem;
      border-radius: 8px;
      font-size: 0.85rem;
      color: #ddd;
    }
  `]
})
export class CarrosselPratosAlemaesComponent {
    @Input() dishes: Dish[] = [];
    currentIndex = 0;

    next() {
        if (this.currentIndex < this.dishes.length - 1) {
            this.currentIndex++;
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
        }
    }

    getTransform() {
        return `translateX(-${this.currentIndex * 382}px)`; // 350px width + 32px margin
    }
}
