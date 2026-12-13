import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';

@Component({
  selector: 'app-cadastro-usuario',
  imports: [RouterLink, BotaoVoltar],
  templateUrl: './cadastro-usuario.html',
  styleUrl: './cadastro-usuario.css',
})
export class CadastroUsuario {}
