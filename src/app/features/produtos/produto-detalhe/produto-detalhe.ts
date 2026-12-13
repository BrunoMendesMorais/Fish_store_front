import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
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
  private readonly auth = inject(AuthService);
  private readonly loja = inject(LojaService);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly produto = this.loja.produtoDetalhe;
  protected readonly carregandoProduto = this.loja.carregandoProduto;
  protected readonly erroProduto = this.loja.erroProduto;
  protected readonly erroCarrinho = this.loja.erroCarrinho;
  protected readonly carregandoSemelhantes = this.loja.carregandoSemelhantes;
  protected readonly alterandoCarrinho = this.loja.alterandoCarrinho;
  protected readonly indiceImagemAtiva = signal(0);
  protected readonly mensagemCarrinho = signal('');

  protected readonly imagemPrincipal = computed(() => {
    const imagens = this.produto()?.imagens ?? [];
    const indice = this.indiceImagemAtiva();
    return imagens[indice]?.url_img ?? imagens[0]?.url_img ?? 'images/produtos/produto-vara.png';
  });

  protected readonly disponivel = computed(() => {
    const produto = this.produto();
    return !!produto && produto.status === 'ativo' && produto.estoque > 0;
  });

  protected readonly semelhantes = this.loja.produtosSemelhantes;

  constructor() {
    effect(() => {
      const idProduto = this.idRota();
      if (!Number.isInteger(idProduto) || idProduto <= 0) return;
      this.indiceImagemAtiva.set(0);
      void this.loja.carregarProduto(idProduto);
      void this.loja.carregarSemelhantes(idProduto);
    });
  }

  protected selecionarImagem(indice: number): void {
    this.indiceImagemAtiva.set(indice);
  }

  protected tentarCarregarProduto(): void {
    void this.loja.carregarProduto(this.idRota());
  }

  protected async adicionarAoCarrinho(): Promise<void> {
    if (!this.auth.autenticado()) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const produto = this.produto();
    if (!produto) return;
    const adicionado = await this.loja.adicionarAoCarrinho(produto.id_produto);
    this.mensagemCarrinho.set(adicionado ? 'Produto adicionado ao carrinho.' : '');
  }

  protected comprarAgora(): void {
    if (!this.auth.autenticado()) {
      void this.router.navigateByUrl('/login');
      return;
    }

    const produto = this.produto();
    if (!produto) return;
    this.loja.iniciarCompraDireta(produto, 1);
    void this.router.navigateByUrl('/pedidos/novo');
  }
}
