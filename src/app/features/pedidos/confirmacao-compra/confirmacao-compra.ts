import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';

@Component({
  selector: 'app-confirmacao-compra',
  imports: [RouterLink, BotaoVoltar],
  templateUrl: './confirmacao-compra.html',
  styleUrl: './confirmacao-compra.css',
})
export class ConfirmacaoCompra {
  protected readonly codigoVenda = '21354387589134899128409490832109480';
}
