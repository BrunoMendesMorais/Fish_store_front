import { Component } from '@angular/core';
import { CARRINHO_EXEMPLO, ENDERECOS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-checkout-pedido',
  imports: [BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra],
  templateUrl: './checkout-pedido.html',
  styleUrl: './checkout-pedido.css',
})
export class CheckoutPedido {
  protected readonly enderecoEntrega = ENDERECOS_EXEMPLO[0];
  protected readonly itens = CARRINHO_EXEMPLO.filter((item) => item.selecionado && !item.indisponivel);
  protected readonly resumoExemplo = {
    subtotal: 4399.98,
    desconto: 400,
    total: 3999.98,
  };
}
