import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { COMPRAS_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { StatusPedido } from '../../../shared/status-pedido/status-pedido';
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

  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: COMPRAS_EXEMPLO[0].id_compra },
  );

  protected readonly compra = computed(
    () =>
      COMPRAS_EXEMPLO.find((c) => c.id_compra === this.idRota()) ?? COMPRAS_EXEMPLO[0],
  );

  protected readonly descontoTotal = computed(
    () => Math.max(this.compra().sub_total - this.compra().valor_total, 0),
  );
}
