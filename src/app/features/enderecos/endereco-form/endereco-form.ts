import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ENDERECOS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard, EnderecoCardDados } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-endereco-form',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './endereco-form.html',
  styleUrl: './endereco-form.css',
})
export class EnderecoForm {
  private readonly route = inject(ActivatedRoute);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  protected readonly modoEdicao = computed(() => this.idRota() !== null);

  protected readonly enderecoInicial = computed<EnderecoCardDados>(() => {
    const id = Number(this.idRota());
    if (!id) {
      return { cep: '', cidade: '', uf: '', bairro: '', logradouro: '', numero: '' };
    }
    return ENDERECOS_EXEMPLO.find((e) => e.id_endereco === id) ?? ENDERECOS_EXEMPLO[0];
  });
}
