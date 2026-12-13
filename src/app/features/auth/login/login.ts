import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';

@Component({
  selector: 'app-login',
  imports: [RouterLink, BotaoVoltar],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {}
