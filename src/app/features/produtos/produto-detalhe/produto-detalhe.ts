import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';
import { CardProduto } from '../card-produto/card-produto';

@Component({
  selector: 'app-produto-detalhe',
  imports: [BotaoVoltar, CardProduto, PrecoBrlPipe],
  templateUrl: './produto-detalhe.html',
  styleUrl: './produto-detalhe.css',
})
export class ProdutoDetalhe {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: 1 },
  );

  protected readonly produto = computed(
    () => this.loja.produtoPorId(this.idRota()) ?? this.loja.produtos()[0],
  );

  protected readonly indiceImagemAtiva = signal<number>(0);
  protected readonly mensagemCarrinho = signal('');

  protected readonly imagemPrincipal = computed(() => {
    const imgs = this.produto().imagens;
    const idx = this.indiceImagemAtiva();
    return imgs[idx]?.url_img ?? imgs[0]?.url_img ?? 'images/produtos/produto-vara.png';
  });

  protected readonly disponivel = computed(
    () => !!this.produto() && this.produto().status === 'ativo' && this.produto().estoque > 0,
  );

  protected readonly semelhantes = computed(() =>
    this.loja.produtos().filter(
      (p) => p.id_produto !== this.produto().id_produto && p.status === 'ativo',
    ).slice(0, 4),
  );

  protected selecionarImagem(indice: number): void {
    this.indiceImagemAtiva.set(indice);
  }

  protected adicionarAoCarrinho(): void {
    this.mensagemCarrinho.set(
      this.loja.adicionarAoCarrinho(this.produto().id_produto)
        ? 'Produto adicionado ao carrinho.'
        : 'Você já atingiu o estoque disponível deste produto.',
    );
  }

  protected comprarAgora(): void {
    const produtoId = this.produto().id_produto;
    const adicionado = this.loja.adicionarAoCarrinho(produtoId);
    const itemExistente = this.loja.carrinho().find((item) => item.produto.id_produto === produtoId);

    if (!adicionado && (!itemExistente || itemExistente.indisponivel)) {
      this.mensagemCarrinho.set('Não foi possível adicionar este produto ao carrinho.');
      return;
    }

    if (itemExistente && !itemExistente.selecionado) this.loja.alternarSelecao(itemExistente.id_item);
    void this.router.navigateByUrl('/pedidos/novo');
  }
}
