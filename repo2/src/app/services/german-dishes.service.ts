import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import contract from '../../../../.agents/contracts/api-comida-alema-GET.json';

export interface Dish {
    id: number;
    nome_do_prato: string;
    ingredientes_principais: string[];
    preco: number;
    is_vegano: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class GermanDishesService {
    constructor() { }

    getDishes(): Observable<Dish[]> {
        // Retorna os dados diretamente do contrato importado
        return of(contract.expected_mock_response.dishes as Dish[]);
    }
}
