import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { StatusPedido } from '../../../shared/status-pedido/status-pedido';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-pedido-detalhe',
  imports: [BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra, StatusPedido],
  templateUrl: './pedido-detalhe.html',
  styleUrl: './pedido-detalhe.css',
})
export class PedidoDetalhe {
  private readonly route = inject(ActivatedRoute);
  private readonly loja = inject(LojaService);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly compra = computed(
    () => this.loja.pedidos().find((pedido) => pedido.id_compra === this.idRota()) ?? null,
  );
  protected readonly carregando = this.loja.carregandoPedido;
  protected readonly erro = this.loja.erroPedidos;
  protected readonly descontoTotal = computed(() => {
    const compra = this.compra();
    return compra ? Math.max(compra.sub_total - compra.valor_total, 0) : 0;
  });

  constructor() {
    effect(() => {
      const idCompra = this.idRota();
      const carregado = this.loja.pedidos().some((pedido) => pedido.id_compra === idCompra);
      if (Number.isInteger(idCompra) && idCompra > 0 && !carregado) {
        void this.loja.carregarPedido(idCompra);
      }
    });
  }

  protected cancelarPedido(): void {
    const compra = this.compra();
    if (compra) void this.loja.cancelarPedido(compra.id_compra);
  }
}
