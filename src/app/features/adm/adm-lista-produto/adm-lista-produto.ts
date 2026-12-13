import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIAS_EXEMPLO } from '../../../model/dadosExemplo';
import { Produto } from '../../../model/produto';
import { BarraBusca } from '../../../shared/barra-busca/barra-busca';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ModalCategorias } from '../../../shared/modal-categorias/modal-categorias';
import { CardProduto } from '../../produtos/card-produto/card-produto';

@Component({
  selector: 'app-adm-lista-produto',
  imports: [RouterLink, BotaoVoltar, BarraBusca, CardProduto, ModalCategorias],
  templateUrl: './adm-lista-produto.html',
  styleUrl: './adm-lista-produto.css',
})
export class AdmListaProduto {
  protected readonly categorias = CATEGORIAS_EXEMPLO;
  protected readonly produtos: readonly Produto[] = [];
  protected readonly modalCategoriasAberto = signal<boolean>(false);
}
