import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
export class ConfirmacaoCompra implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);
  private readonly idRota = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) },
  );

  protected readonly compra = computed(() =>
    this.loja.pedidos().find((pedido) => pedido.id_compra === this.idRota()),
  );
  protected readonly codigoVenda = computed(() => this.compra()?.id_compra ?? '');

  ngOnInit(): void {
    if (!this.compra()) void this.router.navigateByUrl('/pedidos');
  }
}
