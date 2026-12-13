import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ENDERECOS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-enderecos-lista',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './enderecos-lista.html',
  styleUrl: './enderecos-lista.css',
})
export class EnderecosLista {
  protected readonly enderecos = ENDERECOS_EXEMPLO;
  protected readonly idSelecionado = ENDERECOS_EXEMPLO[0].id_endereco;
}
