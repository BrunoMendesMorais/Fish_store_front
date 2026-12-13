import { Component } from '@angular/core';
import { Compra } from '../../../model/compra';
import { COMPRAS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { CardPedido } from '../card-pedido/card-pedido';

interface GrupoPedidos {
  data: string;
  compras: readonly Compra[];
}

@Component({
  selector: 'app-pedidos-lista',
  imports: [BotaoVoltar, CardPedido],
  templateUrl: './pedidos-lista.html',
  styleUrl: './pedidos-lista.css',
})
export class PedidosLista {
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
