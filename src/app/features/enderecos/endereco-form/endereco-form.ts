import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
export class EnderecoForm implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly loja = inject(LojaService);
  private readonly idRota = Number(this.route.snapshot.paramMap.get('id')) || null;

  protected readonly modoEdicao = signal(this.idRota !== null);
  protected readonly erro = signal('');
  protected readonly erroApi = this.loja.erroEnderecos;
  protected readonly salvando = this.loja.salvandoEndereco;
  protected readonly endereco = signal<EnderecoCliente>({
    id_endereco: this.idRota ?? 0,
    id_cliente: 0,
    cep: '',
    cidade: '',
    uf: '',
    bairro: '',
    logradouro: '',
    numero: '',
  });

  ngOnInit(): void {
    void this.inicializar();
  }

  private async inicializar(): Promise<void> {
    await this.loja.carregarEnderecos();
    if (this.idRota === null) return;

    const encontrado = this.loja.enderecos().find((endereco) => endereco.id_endereco === this.idRota);
    if (encontrado) {
      this.endereco.set(encontrado);
    } else if (!this.loja.erroEnderecos()) {
      this.erro.set('Endereço não encontrado.');
    }
  }

  protected atualizarEndereco(alteracao: Partial<EnderecoCardDados>): void {
    this.endereco.update((atual) => ({ ...atual, ...alteracao }));
  }

  protected async salvar(): Promise<void> {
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

    this.erro.set('');
    const idSalvo = await this.loja.salvarEndereco({ ...atual, uf: atual.uf.toUpperCase() });
    if (idSalvo !== null) void this.router.navigateByUrl('/usuario/enderecos');
  }
}
