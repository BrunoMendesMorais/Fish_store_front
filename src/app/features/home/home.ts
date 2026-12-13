import { Component } from '@angular/core';
import { CATEGORIAS_EXEMPLO, PRODUTOS_EXEMPLO } from '../../model/dadosExemplo';
import { BarraBusca } from '../../shared/barra-busca/barra-busca';
import { CardProduto } from '../produtos/card-produto/card-produto';

@Component({
  selector: 'app-home',
  imports: [BarraBusca, CardProduto],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly categorias = CATEGORIAS_EXEMPLO;
  protected readonly produtos = PRODUTOS_EXEMPLO.filter((p) => p.status === 'ativo').slice(0, 12);
}
