import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CATEGORIAS_EXEMPLO, PRODUTOS_EXEMPLO } from '../../../model/dadosExemplo';
import { ProdutoImg } from '../../../model/produtoImg';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';

@Component({
  selector: 'app-produto-form',
  imports: [RouterLink, BotaoVoltar, PrecoBrlPipe],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css',
})
export class ProdutoForm {
  private readonly route = inject(ActivatedRoute);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  protected readonly categorias = CATEGORIAS_EXEMPLO;
  protected readonly modoEdicao = computed(() => this.idRota() !== null);

  protected readonly produtoAtual = computed(() => {
    const id = Number(this.idRota());
    if (!id) return null;
    return PRODUTOS_EXEMPLO.find((p) => p.id_produto === id) ?? PRODUTOS_EXEMPLO[0];
  });

  protected readonly imagensExibidas = computed<readonly ProdutoImg[]>(() => {
    const prod = this.produtoAtual();
    if (prod) return prod.imagens.slice(0, 3);
    return PRODUTOS_EXEMPLO[0].imagens.slice(0, 3);
  });
}
