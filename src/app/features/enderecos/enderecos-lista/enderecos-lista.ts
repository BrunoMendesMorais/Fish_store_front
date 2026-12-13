import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../endereco-card/endereco-card';

@Component({
  selector: 'app-enderecos-lista',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './enderecos-lista.html',
  styleUrl: './enderecos-lista.css',
})
export class EnderecosLista implements OnInit {
  private readonly loja = inject(LojaService);
  private readonly router = inject(Router);
  protected readonly enderecos = this.loja.enderecos;
  protected readonly idSelecionado = this.loja.enderecoSelecionadoId;
  protected readonly carregando = this.loja.carregandoEnderecos;
  protected readonly erro = this.loja.erroEnderecos;

  ngOnInit(): void {
    void this.loja.carregarEnderecos();
  }

  protected selecionar(idEndereco: number): void {
    this.loja.selecionarEndereco(idEndereco);
  }

  protected remover(idEndereco: number): void {
    void this.loja.removerEndereco(idEndereco);
  }

  protected confirmarEndereco(): void {
    if (this.idSelecionado() !== null) void this.router.navigateByUrl('/pedidos/novo');
  }
}
