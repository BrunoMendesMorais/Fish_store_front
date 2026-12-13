import { Component, computed, signal } from '@angular/core';
import { Compra } from '../../../model/compra';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { StatusPedido } from '../../../shared/status-pedido/status-pedido';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-adm-detalhe-pedido',
  imports: [BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra, StatusPedido],
  templateUrl: './adm-detalhe-pedido.html',
  styleUrl: './adm-detalhe-pedido.css',
})
export class AdmDetalhePedido {
  protected readonly compra = signal<Compra | null>(null);
  protected readonly descontoTotal = computed(() => {
    const compra = this.compra();
    return compra ? Math.max(compra.sub_total - compra.valor_total, 0) : 0;
  });
}
