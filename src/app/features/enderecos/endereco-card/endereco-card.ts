import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

export interface EnderecoCardDados {
  cep: string;
  cidade: string;
  uf: string;
  bairro: string;
  logradouro: string;
  numero: string;
}

@Component({
  selector: 'app-endereco-card',
  imports: [FormsModule, RouterLink],
  templateUrl: './endereco-card.html',
  styleUrl: './endereco-card.css',
})
export class EnderecoCard {
  readonly endereco = input<EnderecoCardDados>({
    cep: '',
    cidade: '',
    uf: '',
    bairro: '',
    logradouro: '',
    numero: '',
  });
  readonly selecionavel = input<boolean>(false);
  readonly selecionado = input<boolean>(false);
  readonly acoes = input<boolean>(false);
  readonly editando = input<boolean>(false);
  readonly rotaEditar = input<string | readonly (string | number)[] | null>(null);
  readonly selecionar = output<void>();
  readonly excluir = output<void>();
  readonly alteracao = output<Partial<EnderecoCardDados>>();

  protected alterarCampo(campo: keyof EnderecoCardDados, valor: string): void {
    this.alteracao.emit({ [campo]: valor });
  }
}
