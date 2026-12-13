import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-checkout-pedido',
  imports: [FormsModule, BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra],
  templateUrl: './checkout-pedido.html',
  styleUrl: './checkout-pedido.css',
})
export class CheckoutPedido implements OnInit {
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);

  protected readonly enderecoEntrega = this.loja.enderecoSelecionado;
  protected readonly itens = this.loja.itensSelecionados;
  protected readonly resumo = this.loja.resumoCarrinho;
  protected readonly pagamentos = [
    { id: 1, nome: 'Pix' },
    { id: 2, nome: 'Cartão de crédito' },
    { id: 3, nome: 'Boleto' },
  ];
  protected readonly pagamentoSelecionado = signal(1);

  ngOnInit(): void {
    if (this.itens().length === 0) {
      void this.router.navigateByUrl('/carrinho');
    } else if (!this.enderecoEntrega()) {
      void this.router.navigateByUrl('/usuario/enderecos');
    }
  }

  protected finalizarCompra(): void {
    const compra = this.loja.finalizarCompra(this.pagamentoSelecionado());
    if (compra) void this.router.navigate(['/pedidos/confirmacao', compra.id_compra]);
  }

  protected selecionarPagamento(id: number): void {
    this.pagamentoSelecionado.set(id);
  }
}
