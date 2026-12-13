import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Compra } from '../../../model/compra';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';

@Component({
  selector: 'app-card-pedido',
  imports: [RouterLink, PrecoBrlPipe],
  templateUrl: './card-pedido.html',
  styleUrl: './card-pedido.css',
})
export class CardPedido {
  readonly compra = input.required<Compra>();
  readonly rota = input.required<string | readonly (string | number)[]>();
  readonly adm = input<boolean>(false);

  protected readonly primeiroItem = computed(() => this.compra().itens[0]);

  protected readonly linhaEntrega = computed(() => {
    const c = this.compra();
    if (c.status === 'Cancelado') return 'Pedido cancelado';
    if (!c.data_entrega) return 'Aguardando entrega';
    const data = new Date(c.data_entrega);
    if (Number.isNaN(data.getTime())) return `Chegou no dia ${c.data_entrega}`;
    const dataFormatada = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(data);
    return `Chegou no dia ${dataFormatada}`;
  });
}
