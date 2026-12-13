import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';

@Component({
  selector: 'app-confirmacao-compra',
  imports: [RouterLink, BotaoVoltar],
  templateUrl: './confirmacao-compra.html',
  styleUrl: './confirmacao-compra.css',
})
export class ConfirmacaoCompra {
  private readonly route = inject(ActivatedRoute);
  private readonly loja = inject(LojaService);
  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly compra = computed(() =>
    this.loja.pedidos().find((pedido) => pedido.id_compra === this.idRota()),
  );
  protected readonly codigoVenda = computed(() => this.compra()?.id_compra ?? '');
  protected readonly carregando = this.loja.carregandoPedido;
  protected readonly erro = this.loja.erroPedidos;

  constructor() {
    effect(() => {
      const idCompra = this.idRota();
      const carregado = this.loja.pedidos().some((pedido) => pedido.id_compra === idCompra);
      if (Number.isInteger(idCompra) && idCompra > 0 && !carregado) {
        void this.loja.carregarPedido(idCompra);
      }
    });
  }
}
