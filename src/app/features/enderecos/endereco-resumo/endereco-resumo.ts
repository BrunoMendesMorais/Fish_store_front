import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface EnderecoResumoDados {
  uf: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
}

@Component({
  selector: 'app-endereco-resumo',
  imports: [RouterLink],
  templateUrl: './endereco-resumo.html',
  styleUrl: './endereco-resumo.css',
})
export class EnderecoResumo {
  readonly endereco = input.required<EnderecoResumoDados>();
  readonly rotaAlterar = input<string | readonly string[] | null>(null);
  readonly queryParams = input<Record<string, string | number> | null>(null);
}
