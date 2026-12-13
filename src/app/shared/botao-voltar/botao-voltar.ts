import { Location } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-botao-voltar',
  imports: [RouterLink],
  templateUrl: './botao-voltar.html',
  styleUrl: './botao-voltar.css',
})
export class BotaoVoltar {
  private readonly location = inject(Location);

  readonly rota = input<string | readonly string[] | null>(null);

  protected voltar(): void {
    this.location.back();
  }
}
