import { EnderecoCompra } from './enderecoCompra';
import { ItemCompra } from './itemCompra';

export type StatusCompra = 'Em-aberto' | 'Entregue' | 'Cancelado';

export interface Compra {
  id_compra: number;
  id_cliente: number;
  data: string;
  data_entrega?: string | null;
  status: StatusCompra;
  valor_total: number;
  sub_total: number;
  valor_frete: number;
  id_pagamento: number;
  nome_cliente: string;
  endereco: EnderecoCompra;
  itens: ItemCompra[];
}
