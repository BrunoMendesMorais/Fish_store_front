import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-quantidade-controle',
  imports: [],
  templateUrl: './quantidade-controle.html',
  styleUrl: './quantidade-controle.css',
})
export class QuantidadeControle {
  readonly quantidade = input<number>(1);
  readonly maximo = input<number>(9999);
  readonly desabilitado = input<boolean>(false);
  readonly alterada = output<number>();

  protected diminuir(): void {
    if (!this.desabilitado() && this.quantidade() > 1) this.alterada.emit(this.quantidade() - 1);
  }

  protected aumentar(): void {
    if (!this.desabilitado() && this.quantidade() < this.maximo()) {
      this.alterada.emit(this.quantidade() + 1);
    }
  }
}
