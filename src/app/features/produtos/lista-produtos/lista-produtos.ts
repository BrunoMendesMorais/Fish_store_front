import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LojaService } from '../../../core/loja/loja.service';
import { BarraBusca } from '../../../shared/barra-busca/barra-busca';
import { ConsultaProdutos } from '../../../shared/barra-busca/barra-busca';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { CardProduto } from '../card-produto/card-produto';

@Component({
  selector: 'app-lista-produtos',
  imports: [BotaoVoltar, BarraBusca, CardProduto],
  templateUrl: './lista-produtos.html',
  styleUrl: './lista-produtos.css',
})
export class ListaProdutos implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);
  private readonly consulta = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => ({
        termo: params.get('busca') ?? '',
        categoriaId: Number(params.get('categoria')) || null,
      })),
    ),
    { initialValue: { termo: '', categoriaId: null } },
  );

  protected readonly categorias = this.loja.categorias;
  protected readonly carregandoProdutos = this.loja.carregandoProdutos;
  protected readonly erroProdutos = this.loja.erroProdutos;
  protected readonly erroCategorias = this.loja.erroCategorias;
  protected readonly termo = computed(() => this.consulta().termo);
  protected readonly categoriaAtivaId = computed(() => this.consulta().categoriaId);
  protected readonly produtos = computed(() => {
    const { termo, categoriaId } = this.consulta();
    const normalizado = termo.toLocaleLowerCase('pt-BR');
    return this.loja.produtos().filter((produto) => {
      if (produto.status !== 'ativo') return false;
      if (categoriaId !== null && produto.id_categoria !== categoriaId) return false;
      if (!normalizado) return true;
      return `${produto.nome} ${produto.descricao}`.toLocaleLowerCase('pt-BR').includes(normalizado);
    });
  });

  ngOnInit(): void {
    void this.loja.carregarProdutos();
    void this.loja.carregarCategorias();
  }

  protected tentarCarregarProdutosNovamente(): void {
    void this.loja.carregarProdutos();
    void this.loja.carregarCategorias();
  }

  protected pesquisar(consulta: ConsultaProdutos): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        busca: consulta.termo || null,
        categoria: consulta.categoriaId,
      },
    });
  }
}
