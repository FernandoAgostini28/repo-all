import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { GermanDish } from '../../models/dish';
import { GermanFoodService } from '../../services/german-food.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-listagem-cards-pratos',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './listagem-cards-pratos.component.html',
    styleUrls: ['./listagem-cards-pratos.component.scss']
})
export class ListagemCardsPratosComponent implements OnInit {
    dishes$: Observable<GermanDish[]> | undefined;

    constructor(private germanFoodService: GermanFoodService) { }

    ngOnInit(): void {
        this.dishes$ = this.germanFoodService.getDishes();
    }
}
