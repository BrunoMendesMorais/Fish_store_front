import { Component, input } from '@angular/core';

@Component({
  selector: 'app-quantidade-controle',
  imports: [],
  templateUrl: './quantidade-controle.html',
  styleUrl: './quantidade-controle.css',
})
export class QuantidadeControle {
  readonly quantidade = input<number>(1);
  readonly desabilitado = input<boolean>(false);
}
