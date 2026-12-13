import { Component, computed, inject } from '@angular/core';
import { CATEGORIAS_EXEMPLO } from '../../model/dadosExemplo';
import { LojaService } from '../../core/loja/loja.service';
import { BarraBusca } from '../../shared/barra-busca/barra-busca';
import { CardProduto } from '../produtos/card-produto/card-produto';

@Component({
  selector: 'app-home',
  imports: [BarraBusca, CardProduto],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly loja = inject(LojaService);
  protected readonly categorias = CATEGORIAS_EXEMPLO;
  protected readonly produtos = computed(() =>
    this.loja.produtos().filter((produto) => produto.status === 'ativo').slice(0, 12),
  );
}
