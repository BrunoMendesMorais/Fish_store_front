import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-checkout-pedido',
  imports: [RouterLink, BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra],
  templateUrl: './checkout-pedido.html',
  styleUrl: './checkout-pedido.css',
})
export class CheckoutPedido implements OnInit {
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);

  protected readonly enderecoEntrega = this.loja.enderecoSelecionado;
  protected readonly itens = this.loja.itensSelecionados;
  protected readonly resumo = this.loja.resumoCarrinho;
  protected readonly erro = this.loja.erroPedidos;
  protected readonly erroCarrinho = this.loja.erroCarrinho;
  protected readonly erroEnderecos = this.loja.erroEnderecos;
  protected readonly carregandoCarrinho = this.loja.carregandoCarrinho;
  protected readonly carregandoEnderecos = this.loja.carregandoEnderecos;
  protected readonly finalizando = this.loja.finalizandoCompra;

  ngOnInit(): void {
    void this.loja.carregarCarrinho();
    void this.loja.carregarEnderecos();
  }

  protected async finalizarCompra(): Promise<void> {
    const compra = await this.loja.finalizarCompra();
    if (compra) void this.router.navigate(['/pedidos/confirmacao', compra.id_compra]);
  }
}
