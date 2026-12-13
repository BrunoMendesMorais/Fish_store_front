import { Component } from '@angular/core';
import { Compra } from '../../../model/compra';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { CardPedido } from '../../pedidos/card-pedido/card-pedido';

interface GrupoPedidos {
  data: string;
  compras: readonly Compra[];
}

@Component({
  selector: 'app-adm-pedido',
  imports: [BotaoVoltar, CardPedido],
  templateUrl: './adm-pedido.html',
  styleUrl: './adm-pedido.css',
})
export class AdmPedido {
  protected readonly filtros: readonly string[] = ['Todos', 'Em-aberto', 'Entregue', 'Cancelado'];
  protected readonly grupos: readonly GrupoPedidos[] = [];
}
