import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ENDERECOS_EXEMPLO, USUARIO_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../../enderecos/endereco-card/endereco-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario {
  protected readonly usuario = USUARIO_EXEMPLO;
  protected readonly enderecos = ENDERECOS_EXEMPLO;
}
