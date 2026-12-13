import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LojaService } from '../../../core/loja/loja.service';
import { EnderecoCliente } from '../../../model/enderecoCliente';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard, EnderecoCardDados } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-endereco-form',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './endereco-form.html',
  styleUrl: './endereco-form.css',
})
export class EnderecoForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);
  private readonly idRota = Number(this.route.snapshot.paramMap.get('id')) || null;
  private readonly pedidoId = toSignal(
    this.route.queryParamMap.pipe(map((params) => Number(params.get('pedido')) || null)),
    { initialValue: Number(this.route.snapshot.queryParamMap.get('pedido')) || null },
  );

  protected readonly modoEdicao = signal(this.idRota !== null);
  protected readonly erro = signal('');
  protected readonly endereco = signal<EnderecoCliente>(this.buscarEnderecoInicial());

  protected atualizarEndereco(alteracao: Partial<EnderecoCardDados>): void {
    this.endereco.update((atual) => ({ ...atual, ...alteracao }));
  }

  protected salvar(): void {
    const atual = this.endereco();
    const obrigatorios = [atual.cep, atual.cidade, atual.uf, atual.bairro, atual.logradouro, atual.numero];
    if (obrigatorios.some((valor) => !valor.trim())) {
      this.erro.set('Preencha todos os campos do endereço.');
      return;
    }
    if (atual.cep.replace(/\D/g, '').length !== 8 || atual.uf.trim().length !== 2) {
      this.erro.set('Confira o CEP e a sigla do estado.');
      return;
    }

    this.loja.salvarEndereco({ ...atual, uf: atual.uf.toUpperCase() });
    void this.router.navigate(['/usuario/enderecos'], {
      queryParams: this.pedidoId() ? { pedido: this.pedidoId() } : undefined,
    });
  }

  private buscarEnderecoInicial(): EnderecoCliente {
    const salvo = this.idRota === null
      ? undefined
      : this.loja.enderecos().find((endereco) => endereco.id_endereco === this.idRota);
    return salvo ?? {
      id_endereco: 0,
      id_cliente: 1,
      cep: '',
      cidade: '',
      uf: '',
      bairro: '',
      logradouro: '',
      numero: '',
    };
  }
}
