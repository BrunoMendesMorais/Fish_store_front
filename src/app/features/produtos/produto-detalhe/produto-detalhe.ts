import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PRODUTOS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';
import { CardProduto } from '../card-produto/card-produto';

@Component({
  selector: 'app-produto-detalhe',
  imports: [RouterLink, BotaoVoltar, CardProduto, PrecoBrlPipe],
  templateUrl: './produto-detalhe.html',
  styleUrl: './produto-detalhe.css',
})
export class ProdutoDetalhe {
  private readonly route = inject(ActivatedRoute);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: 1 },
  );

  protected readonly produto = computed(
    () =>
      PRODUTOS_EXEMPLO.find((p) => p.id_produto === this.idRota()) ?? PRODUTOS_EXEMPLO[0],
  );

  protected readonly indiceImagemAtiva = signal<number>(0);

  protected readonly imagemPrincipal = computed(() => {
    const imgs = this.produto().imagens;
    const idx = this.indiceImagemAtiva();
    return imgs[idx]?.url_img ?? imgs[0]?.url_img ?? 'images/produtos/produto-vara.png';
  });

  protected readonly disponivel = computed(
    () => this.produto().status === 'ativo' && this.produto().estoque > 0,
  );

  protected readonly semelhantes = computed(() =>
    PRODUTOS_EXEMPLO.filter(
      (p) => p.id_produto !== this.produto().id_produto && p.status === 'ativo',
    ).slice(0, 4),
  );

  protected selecionarImagem(indice: number): void {
    this.indiceImagemAtiva.set(indice);
  }
}
