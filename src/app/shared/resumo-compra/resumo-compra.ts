import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrecoBrlPipe } from '../pipes/preco-brl-pipe';

@Component({
  selector: 'app-resumo-compra',
  imports: [RouterLink, PrecoBrlPipe],
  templateUrl: './resumo-compra.html',
  styleUrl: './resumo-compra.css',
})
export class ResumoCompra {
  readonly titulo = input<string>('Resumo da Compra');
  readonly labelSubtotal = input<string>('Sub-total');
  readonly mostrarDivisor = input<boolean>(true);
  readonly subtotal = input<number>(0);
  readonly desconto = input<number>(0);
  readonly total = input<number>(0);
  readonly textoBotao = input<string | null>(null);
  readonly rotaBotao = input<string | readonly (string | number)[] | null>(null);
  readonly desabilitado = input<boolean>(false);
  readonly acionarBotao = output<void>();
}
