import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';
import { QuantidadeControle } from '../../../shared/quantidade-controle/quantidade-controle';

@Component({
  selector: 'app-item-carrinho',
  imports: [RouterLink, PrecoBrlPipe, QuantidadeControle],
  templateUrl: './item-carrinho.html',
  styleUrl: './item-carrinho.css',
})
export class ItemCarrinhoCard {
  readonly nome = input.required<string>();
  readonly imagem = input.required<string>();
  readonly preco = input.required<number>();
  readonly precoAntigo = input<number>(0);
  readonly quantidade = input<number>(1);
  readonly rotaProduto = input.required<string | readonly (string | number)[]>();
  readonly modo = input<'selecionavel' | 'editavel' | 'leitura'>('editavel');
  readonly selecionado = input<boolean>(false);
  readonly indisponivel = input<boolean>(false);
}
