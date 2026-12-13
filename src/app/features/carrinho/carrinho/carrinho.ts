import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ResumoCompra } from '../../../shared/resumo-compra/resumo-compra';
import { ItemCarrinhoCard } from '../item-carrinho/item-carrinho';

@Component({
  selector: 'app-carrinho',
  imports: [RouterLink, BotaoVoltar, ItemCarrinhoCard, ResumoCompra],
  templateUrl: './carrinho.html',
  styleUrl: './carrinho.css',
})
export class Carrinho implements OnInit {
  private readonly loja = inject(LojaService);
  protected readonly itens = this.loja.carrinho;
  protected readonly resumo = this.loja.resumoCarrinho;
  protected readonly todosSelecionados = this.loja.todosSelecionados;
  protected readonly carregando = this.loja.carregandoCarrinho;
  protected readonly erro = this.loja.erroCarrinho;
  protected readonly temItensSelecionados = computed(() => this.loja.itensSelecionados().length > 0);

  ngOnInit(): void {
    this.loja.limparCompraDireta();
    void this.loja.carregarCarrinho();
  }

  protected alternarTodos(): void {
    this.loja.selecionarTodos(!this.todosSelecionados());
  }

  protected atualizarQuantidade(idItem: number, quantidade: number): void {
    this.loja.definirQuantidade(idItem, quantidade);
  }

  protected alternarSelecao(idItem: number): void {
    this.loja.alternarSelecao(idItem);
  }

  protected remover(idItem: number): void {
    this.loja.removerDoCarrinho(idItem);
  }
}
