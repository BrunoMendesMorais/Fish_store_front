import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-enderecos-lista',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './enderecos-lista.html',
  styleUrl: './enderecos-lista.css',
})
export class EnderecosLista {
  private readonly loja = inject(LojaService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly pedidoId = toSignal(
    this.route.queryParamMap.pipe(map((params) => Number(params.get('pedido')) || null)),
    { initialValue: Number(this.route.snapshot.queryParamMap.get('pedido')) || null },
  );
  protected readonly enderecos = this.loja.enderecos;
  protected readonly idSelecionado = this.loja.enderecoSelecionadoId;

  protected selecionar(idEndereco: number): void {
    this.loja.selecionarEndereco(idEndereco);
  }

  protected remover(idEndereco: number): void {
    this.loja.removerEndereco(idEndereco);
  }

  protected confirmarEndereco(): void {
    if (this.idSelecionado() === null) return;

    const pedidoId = this.pedidoId();
    if (pedidoId !== null && this.loja.atualizarEnderecoPedido(pedidoId)) {
      void this.router.navigate(['/pedidos', pedidoId]);
      return;
    }

    void this.router.navigateByUrl('/pedidos/novo');
  }
}
