import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
export class PedidoDetalhe implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly compra = computed(
    () => this.loja.pedidos().find((pedido) => pedido.id_compra === this.idRota()),
  );

  protected readonly descontoTotal = computed(
    () => {
      const compra = this.compra();
      return compra ? Math.max(compra.sub_total - compra.valor_total, 0) : 0;
    },
  );

  ngOnInit(): void {
    if (!this.compra()) void this.router.navigateByUrl('/pedidos');
  }

  protected cancelarPedido(): void {
    const compra = this.compra();
    if (compra) this.loja.cancelarPedido(compra.id_compra);
  }
}
