import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Produto } from '../../../model/produto';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';

@Component({
  selector: 'app-card-produto',
  imports: [RouterLink, PrecoBrlPipe],
  templateUrl: './card-produto.html',
  styleUrl: './card-produto.css',
})
export class CardProduto {
  readonly produto = input.required<Produto>();
  readonly rota = input.required<string | readonly (string | number)[]>();

  protected readonly imagemCapa = computed(() => {
    const imgs = this.produto().imagens;
    return imgs.find((i) => i.capa)?.url_img ?? imgs[0]?.url_img ?? 'images/produtos/produto-vara.png';
  });

  protected readonly inativo = computed(
    () => this.produto().status === 'inativo' || this.produto().estoque <= 0,
  );
}
