import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { EnderecoCliente } from '../../../model/enderecoCliente';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard, EnderecoCardDados } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-endereco-form',
  imports: [FormsModule, RouterLink, BotaoVoltar, EnderecoCard],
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
    const cep = atual.cep.trim();
    const uf = atual.uf.trim();
    const cidade = atual.cidade.trim();
    const bairro = atual.bairro.trim();
    const logradouro = atual.logradouro.trim();
    const numero = atual.numero.trim();

    if (!cep || !cidade || !uf || !bairro || !logradouro || !numero) {
      this.erro.set('Preencha todos os campos do endereço.');
      return;
    }

    if (!/^\d{5}-?\d{3}$/.test(cep)) {
      this.erro.set('Informe um CEP válido com 8 dígitos (ex.: 00000-000).');
      return;
    }

    if (!/^[A-Za-z]{2}$/.test(uf)) {
      this.erro.set('Informe uma sigla de estado (UF) válida com 2 letras.');
      return;
    }

    if (
      cidade.length > 100 ||
      bairro.length > 100 ||
      logradouro.length > 150 ||
      numero.length > 20
    ) {
      this.erro.set('Um ou mais campos excedem o limite máximo de caracteres permitido.');
      return;
    }

    this.erro.set('');
    const idSalvo = await this.loja.salvarEndereco({
      ...atual,
      cep,
      uf: uf.toUpperCase(),
      cidade,
      bairro,
      logradouro,
      numero,
    });
    if (idSalvo !== null) void this.router.navigateByUrl('/usuario/enderecos');
  }
}
