import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { GermanDish } from '../../models/dish';
import { GermanFoodService } from '../../services/german-food.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-carrossel-pratos-alemaes',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './carrossel-pratos-alemaes.component.html',
    styleUrls: ['./carrossel-pratos-alemaes.component.scss']
})
export class CarrosselPratosAlemaesComponent implements OnInit {
    dishes$: Observable<GermanDish[]> | undefined;

    constructor(private germanFoodService: GermanFoodService) { }

    ngOnInit(): void {
        this.dishes$ = this.germanFoodService.getDishes();
    }
}
