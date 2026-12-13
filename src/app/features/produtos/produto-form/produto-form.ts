import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CATEGORIAS_EXEMPLO } from '../../../model/dadosExemplo';
import { Produto } from '../../../model/produto';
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

  protected readonly produtoAtual = computed<Produto | null>(() => null);

  protected readonly imagensExibidas = computed<readonly ProdutoImg[]>(() => []);
}
