import { Component, input, output } from '@angular/core';
import { Categoria } from '../../model/categoria';

@Component({
  selector: 'app-modal-categorias',
  imports: [],
  templateUrl: './modal-categorias.html',
  styleUrl: './modal-categorias.css',
})
export class ModalCategorias {
  readonly aberto = input<boolean>(false);
  readonly categorias = input<readonly Categoria[]>([]);
  readonly fechar = output<void>();
}
