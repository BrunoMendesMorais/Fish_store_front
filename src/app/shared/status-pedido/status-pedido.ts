import { Component, input } from '@angular/core';
import { StatusCompra } from '../../model/compra';

@Component({
  selector: 'app-status-pedido',
  imports: [],
  templateUrl: './status-pedido.html',
  styleUrl: './status-pedido.css',
})
export class StatusPedido {
  readonly status = input.required<StatusCompra>();
}
