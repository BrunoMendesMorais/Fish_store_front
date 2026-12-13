import { Component } from '@angular/core';
import { Compra } from '../../../model/compra';
import { COMPRAS_EXEMPLO } from '../../../model/dadosExemplo';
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
  protected readonly grupos: readonly GrupoPedidos[] = [
    {
      data: '10-09-2026',
      compras: COMPRAS_EXEMPLO.filter((c) => c.data === '10-09-2026'),
    },
    {
      data: '09-09-2026',
      compras: COMPRAS_EXEMPLO.filter((c) => c.data === '09-09-2026'),
    },
  ];
}
