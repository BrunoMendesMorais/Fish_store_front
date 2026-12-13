import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { Compra } from '../../../model/compra';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { CardPedido } from '../card-pedido/card-pedido';

interface GrupoPedidos {
  data: string;
  compras: readonly Compra[];
}

@Component({
  selector: 'app-pedidos-lista',
  imports: [RouterLink, BotaoVoltar, CardPedido],
  templateUrl: './pedidos-lista.html',
  styleUrl: './pedidos-lista.css',
})
export class PedidosLista {
  private readonly loja = inject(LojaService);
  protected readonly grupos = computed<readonly GrupoPedidos[]>(() => {
    const grupos = new Map<string, Compra[]>();
    for (const compra of this.loja.pedidos()) {
      const existentes = grupos.get(compra.data) ?? [];
      existentes.push(compra);
      grupos.set(compra.data, existentes);
    }
    return [...grupos.entries()].map(([data, compras]) => ({ data, compras }));
  });
}
