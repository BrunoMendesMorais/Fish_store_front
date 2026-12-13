import { Component } from '@angular/core';
import { CARRINHO_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { ItemCarrinhoCard } from '../item-carrinho/item-carrinho';

@Component({
  selector: 'app-carrinho',
  imports: [BotaoVoltar, ItemCarrinhoCard, ResumoCompra],
  templateUrl: './carrinho.html',
  styleUrl: './carrinho.css',
})
export class Carrinho {
  protected readonly itens = CARRINHO_EXEMPLO;
  protected readonly resumoExemplo = {
    subtotal: 4399.98,
    desconto: 400,
    total: 3999.98,
  };
}
