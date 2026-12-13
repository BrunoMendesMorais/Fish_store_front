import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { AdminService } from '../../../core/admin/admin.service';
import { Compra } from '../../../model/compra';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { StatusPedido } from '../../../shared/status-pedido/status-pedido';
import { extrairMensagemErroHttp } from '../../../shared/utils/erros-api';
import { ItemCarrinhoCard } from '../../carrinho/item-carrinho/item-carrinho';
import { EnderecoResumo } from '../../enderecos/endereco-resumo/endereco-resumo';

@Component({
  selector: 'app-adm-detalhe-pedido',
  imports: [BotaoVoltar, EnderecoResumo, ItemCarrinhoCard, ResumoCompra, StatusPedido],
  templateUrl: './adm-detalhe-pedido.html',
  styleUrl: './adm-detalhe-pedido.css',
})
export class AdmDetalhePedido {
  private readonly route = inject(ActivatedRoute);
  private readonly adminService = inject(AdminService);

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly compra = signal<Compra | null>(null);
  protected readonly carregando = signal(false);
  protected readonly atualizandoStatus = signal(false);
  protected readonly erro = signal('');
  protected readonly mensagem = signal('');

  protected readonly descontoTotal = computed(() => {
    const compra = this.compra();
    return compra ? Math.max(compra.sub_total - compra.valor_total, 0) : 0;
  });

  constructor() {
    effect(() => {
      const idCompra = this.idRota();
      if (!Number.isInteger(idCompra) || idCompra <= 0) {
        this.compra.set(null);
        return;
      }
      this.carregarPedido(idCompra);
    });
  }

  protected carregarPedido(idCompra = this.idRota()): void {
    if (!Number.isInteger(idCompra) || idCompra <= 0) return;

    this.carregando.set(true);
    this.erro.set('');
    this.mensagem.set('');

    this.adminService.obterPedido(idCompra).subscribe({
      next: (compra) => {
        this.compra.set(compra);
        this.carregando.set(false);
      },
      error: (err: unknown) => {
        this.compra.set(null);
        this.carregando.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar este pedido.'));
      },
    });
  }

  protected atualizarStatus(novoStatus: 'Entregue' | 'Cancelado'): void {
    const pedido = this.compra();
    if (!pedido || pedido.status !== 'Em-aberto' || this.atualizandoStatus()) return;

    this.atualizandoStatus.set(true);
    this.erro.set('');
    this.mensagem.set('');

    this.adminService.atualizarStatusPedido(pedido.id_compra, novoStatus).subscribe({
      next: (atualizado) => {
        this.compra.set(atualizado);
        this.atualizandoStatus.set(false);
        this.mensagem.set(
          novoStatus === 'Entregue'
            ? 'Pedido marcado como Entregue.'
            : 'Pedido cancelado e estoque estornado.',
        );
      },
      error: (err: unknown) => {
        this.atualizandoStatus.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível atualizar o status do pedido.'));
      },
    });
  }
}
