import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Categoria } from '../../model/categoria';

@Component({
  selector: 'app-barra-busca',
  imports: [RouterLink],
  templateUrl: './barra-busca.html',
  styleUrl: './barra-busca.css',
})
export class BarraBusca {
  readonly categorias = input<readonly Categoria[]>([]);
  readonly categoriaAtivaId = input<number | null>(null);
  readonly mostrarBotaoAdicionar = input<boolean>(false);
  readonly rotaBusca = input<string | null>(null);
  readonly abrirCategorias = output<void>();
}
