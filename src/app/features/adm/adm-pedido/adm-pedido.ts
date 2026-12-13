import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AdminService } from '../../../core/admin/admin.service';
import { Compra, StatusCompra } from '../../../model/compra';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { extrairMensagemErroHttp } from '../../../shared/utils/erros-api';
import { CardPedido } from '../../pedidos/card-pedido/card-pedido';

interface GrupoPedidos {
  data: string;
  compras: readonly Compra[];
}

type FiltroPedidoAdmin = 'Todos' | StatusCompra;

@Component({
  selector: 'app-adm-pedido',
  imports: [BotaoVoltar, CardPedido],
  templateUrl: './adm-pedido.html',
  styleUrl: './adm-pedido.css',
})
export class AdmPedido implements OnInit {
  private readonly adminService = inject(AdminService);

  protected readonly filtros: readonly FiltroPedidoAdmin[] = [
    'Todos',
    'Em-aberto',
    'Entregue',
    'Cancelado',
  ];
  protected readonly filtroAtivo = signal<FiltroPedidoAdmin>('Todos');
  protected readonly pedidos = signal<Compra[]>([]);
  protected readonly carregando = signal(false);
  protected readonly erro = signal('');

  protected readonly grupos = computed<readonly GrupoPedidos[]>(() => {
    const mapa = new Map<string, Compra[]>();
    for (const compra of this.pedidos()) {
      const data = this.formatarData(compra.data);
      const lista = mapa.get(data) ?? [];
      lista.push(compra);
      mapa.set(data, lista);
    }
    return [...mapa.entries()].map(([data, compras]) => ({ data, compras }));
  });

  ngOnInit(): void {
    this.carregarPedidos();
  }

  protected selecionarFiltro(filtro: FiltroPedidoAdmin): void {
    this.filtroAtivo.set(filtro);
    this.carregarPedidos();
  }

  protected carregarPedidos(): void {
    const filtro = this.filtroAtivo();
    this.carregando.set(true);
    this.erro.set('');

    this.adminService.listarPedidos(filtro === 'Todos' ? null : filtro).subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.carregando.set(false);
      },
      error: (err: unknown) => {
        this.pedidos.set([]);
        this.carregando.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar os pedidos.'));
      },
    });
  }

  private formatarData(valor: string): string {
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return valor;
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'long',
      timeZone: 'America/Sao_Paulo',
    }).format(data);
  }
}
