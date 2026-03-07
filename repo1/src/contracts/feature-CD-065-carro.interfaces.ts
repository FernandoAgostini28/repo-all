export interface Carro {
  id?: string;
  marca: string;
  modelo: string;
  ano: number;
  cor: string;
  preco: number;
}

export interface CreateCarroRequest extends Omit<Carro, 'id'> {}
