export interface Dish {
  id: number;
  nome_do_prato: string;
  ingredientes_principais: string[];
  preco: number;
  is_vegano: boolean;
}

export interface ComidaAlemaResponse {
  dishes: Dish[];
}
