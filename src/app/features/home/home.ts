import { Component, computed, inject, OnInit } from '@angular/core';
import { LojaService } from '../../core/loja/loja.service';
import { BarraBusca } from '../../shared/barra-busca/barra-busca';
import { CardProduto } from '../produtos/card-produto/card-produto';

@Component({
  selector: 'app-home',
  imports: [BarraBusca, CardProduto],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly loja = inject(LojaService);
  protected readonly categorias = this.loja.categorias;
  protected readonly carregandoProdutos = this.loja.carregandoProdutos;
  protected readonly erroProdutos = this.loja.erroProdutos;
  protected readonly erroCategorias = this.loja.erroCategorias;
  protected readonly produtos = computed(() =>
    this.loja.produtos().filter((produto) => produto.status === 'ativo').slice(0, 12),
  );

  ngOnInit(): void {
    void this.loja.carregarProdutos();
    void this.loja.carregarCategorias();
  }

  protected tentarCarregarNovamente(): void {
    void this.loja.carregarProdutos();
    void this.loja.carregarCategorias();
  }
}
