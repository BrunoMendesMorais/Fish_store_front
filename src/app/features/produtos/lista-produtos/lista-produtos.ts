import { Component } from '@angular/core';
import { CATEGORIAS_EXEMPLO, PRODUTOS_EXEMPLO } from '../../../model/dadosExemplo';
import { BarraBusca } from '../../../shared/barra-busca/barra-busca';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { CardProduto } from '../card-produto/card-produto';

@Component({
  selector: 'app-lista-produtos',
  imports: [BotaoVoltar, BarraBusca, CardProduto],
  templateUrl: './lista-produtos.html',
  styleUrl: './lista-produtos.css',
})
export class ListaProdutos {
  protected readonly categorias = CATEGORIAS_EXEMPLO;
  protected readonly produtos = PRODUTOS_EXEMPLO.filter((p) => p.status === 'ativo');
}
