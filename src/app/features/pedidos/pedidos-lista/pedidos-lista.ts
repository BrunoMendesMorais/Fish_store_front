import { Component, computed, inject, OnInit } from '@angular/core';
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
export class PedidosLista implements OnInit {
  private readonly loja = inject(LojaService);
  protected readonly carregando = this.loja.carregandoPedidos;
  protected readonly erro = this.loja.erroPedidos;
  protected readonly grupos = computed<readonly GrupoPedidos[]>(() => {
    const grupos = new Map<string, Compra[]>();
    for (const compra of this.loja.pedidos()) {
      const data = this.formatarData(compra.data);
      const existentes = grupos.get(data) ?? [];
      existentes.push(compra);
      grupos.set(data, existentes);
    }
    return [...grupos.entries()].map(([data, compras]) => ({ data, compras }));
  });

  ngOnInit(): void {
    void this.loja.carregarPedidos();
  }

  private formatarData(valor: string): string {
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return valor;
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'long',
      timeZone: 'America/Sao_Paulo',
    }).format(data);
  }
}
