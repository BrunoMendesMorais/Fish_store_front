import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Categoria } from '../../model/categoria';

export interface ConsultaProdutos {
  termo: string;
  categoriaId: number | null;
}

@Component({
  selector: 'app-barra-busca',
  imports: [FormsModule],
  templateUrl: './barra-busca.html',
  styleUrl: './barra-busca.css',
})
export class BarraBusca {
  readonly categorias = input<readonly Categoria[]>([]);
  readonly categoriaAtivaId = input<number | null>(null);
  readonly termoInicial = input<string>('');
  readonly mostrarBotaoAdicionar = input<boolean>(false);
  readonly rotaBusca = input<string | null>(null);
  readonly abrirCategorias = output<void>();
  readonly pesquisarProdutos = output<ConsultaProdutos>();

  protected readonly termo = signal('');
  protected readonly categoriaSelecionada = signal<number | null>(null);

  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      this.termo.set(this.termoInicial());
      this.categoriaSelecionada.set(this.categoriaAtivaId());
    });
  }

  protected alternarCategoria(idCategoria: number): void {
    this.categoriaSelecionada.update((atual) => (atual === idCategoria ? null : idCategoria));
    this.buscar();
  }

  protected buscar(): void {
    const consulta: ConsultaProdutos = {
      termo: this.termo().trim(),
      categoriaId: this.categoriaSelecionada(),
    };
    const destino = this.rotaBusca();

    if (destino) {
      void this.router.navigate([destino], {
        queryParams: {
          busca: consulta.termo || null,
          categoria: consulta.categoriaId,
        },
      });
      return;
    }

    this.pesquisarProdutos.emit(consulta);
  }
}
