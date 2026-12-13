import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Compra } from '../../model/compra';
import { EnderecoCliente } from '../../model/enderecoCliente';
import { EnderecoCompra } from '../../model/enderecoCompra';
import { ItemCarrinho } from '../../model/itemCarrinho';
import { ItemCompra } from '../../model/itemCompra';
import { Produto } from '../../model/produto';
import { ENDERECOS_EXEMPLO, PRODUTOS_EXEMPLO } from '../../model/dadosExemplo';
import { AuthService } from '../auth/auth.service';

interface EstadoLoja {
  carrinho: ItemCarrinho[];
  enderecos: EnderecoCliente[];
  pedidos: Compra[];
  enderecoSelecionadoId: number | null;
}

export interface ResumoCarrinho {
  subtotal: number;
  desconto: number;
  total: number;
}

const ESTOQUE_KEY = 'fish-store-estoque';

@Injectable({ providedIn: 'root' })
export class LojaService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly auth = inject(AuthService);
  private emailAtivo = this.auth.usuario()?.email ?? null;
  readonly produtos = signal<Produto[]>(this.lerProdutos());
  private readonly estadoInicial = this.lerEstado(this.emailAtivo);

  readonly carrinho = signal<ItemCarrinho[]>(this.estadoInicial.carrinho);
  readonly enderecos = signal<EnderecoCliente[]>(this.estadoInicial.enderecos);
  readonly pedidos = signal<Compra[]>(this.estadoInicial.pedidos);
  readonly enderecoSelecionadoId = signal<number | null>(this.estadoInicial.enderecoSelecionadoId);

  readonly itensSelecionados = computed(() =>
    this.carrinho().filter((item) => item.selecionado && !item.indisponivel),
  );

  readonly quantidadeCarrinho = computed(() =>
    this.carrinho().reduce((soma, item) => soma + item.quantidade, 0),
  );

  readonly resumoCarrinho = computed<ResumoCarrinho>(() => {
    const itens = this.itensSelecionados();
    const subtotal = itens.reduce((soma, item) => soma + item.produto.preco_unidade * item.quantidade, 0);
    const total = itens.reduce((soma, item) => soma + item.produto.preco_final_unidade * item.quantidade, 0);
    return { subtotal, desconto: Math.max(subtotal - total, 0), total };
  });

  readonly todosSelecionados = computed(() => {
    const disponiveis = this.carrinho().filter((item) => !item.indisponivel);
    return disponiveis.length > 0 && disponiveis.every((item) => item.selecionado);
  });

  readonly enderecoSelecionado = computed(
    () => this.enderecos().find((item) => item.id_endereco === this.enderecoSelecionadoId()) ?? null,
  );

  constructor() {
    effect(() => {
      const email = this.auth.usuario()?.email ?? null;
      if (email === this.emailAtivo) return;

      this.emailAtivo = email;
      const estado = this.lerEstado(email);
      this.carrinho.set(estado.carrinho);
      this.enderecos.set(estado.enderecos);
      this.pedidos.set(estado.pedidos);
      this.enderecoSelecionadoId.set(estado.enderecoSelecionadoId);
    });
  }

  produtoPorId(id: number): Produto | undefined {
    return this.produtos().find((produto) => produto.id_produto === id);
  }

  adicionarAoCarrinho(idProduto: number): boolean {
    this.sincronizarUsuario();
    const produto = this.produtoPorId(idProduto);
    if (!produto || produto.status !== 'ativo' || produto.estoque <= 0) return false;

    const existente = this.carrinho().find((item) => item.produto.id_produto === idProduto);
    if (existente && existente.quantidade >= produto.estoque) return false;

    this.carrinho.update((itens) => {
      const atual = itens.find((item) => item.produto.id_produto === idProduto);
      if (atual) {
        return itens.map((item) =>
          item.id_item === atual.id_item
            ? { ...item, produto, quantidade: item.quantidade + 1, selecionado: true, indisponivel: false }
            : item,
        );
      }

      const novoId = Math.max(0, ...itens.map((item) => item.id_item)) + 1;
      return [...itens, { id_item: novoId, produto, quantidade: 1, selecionado: true, indisponivel: false }];
    });
    this.salvarEstado();
    return true;
  }

  definirQuantidade(idItem: number, quantidade: number): void {
    this.sincronizarUsuario();
    const item = this.carrinho().find((atual) => atual.id_item === idItem);
    if (!item || item.indisponivel) return;

    const estoque = this.produtoPorId(item.produto.id_produto)?.estoque ?? 0;
    const novaQuantidade = Math.min(Math.max(1, Math.floor(quantidade)), estoque);
    if (novaQuantidade < 1) return;

    this.carrinho.update((itens) =>
      itens.map((atual) => (atual.id_item === idItem ? { ...atual, quantidade: novaQuantidade } : atual)),
    );
    this.salvarEstado();
  }

  alternarSelecao(idItem: number): void {
    this.sincronizarUsuario();
    this.carrinho.update((itens) =>
      itens.map((item) =>
        item.id_item === idItem && !item.indisponivel ? { ...item, selecionado: !item.selecionado } : item,
      ),
    );
    this.salvarEstado();
  }

  selecionarTodos(selecionar: boolean): void {
    this.sincronizarUsuario();
    this.carrinho.update((itens) =>
      itens.map((item) => (item.indisponivel ? item : { ...item, selecionado: selecionar })),
    );
    this.salvarEstado();
  }

  removerDoCarrinho(idItem: number): void {
    this.sincronizarUsuario();
    this.carrinho.update((itens) => itens.filter((item) => item.id_item !== idItem));
    this.salvarEstado();
  }

  selecionarEndereco(idEndereco: number): void {
    this.sincronizarUsuario();
    if (!this.enderecos().some((endereco) => endereco.id_endereco === idEndereco)) return;
    this.enderecoSelecionadoId.set(idEndereco);
    this.salvarEstado();
  }

  atualizarEnderecoPedido(idCompra: number): boolean {
    this.sincronizarUsuario();
    const endereco = this.enderecoSelecionado();
    const pedido = this.pedidos().find((atual) => atual.id_compra === idCompra);
    if (!endereco || !pedido || pedido.status !== 'Em-aberto') return false;

    this.pedidos.update((pedidos) =>
      pedidos.map((atual) =>
        atual.id_compra === idCompra
          ? {
              ...atual,
              endereco: { ...endereco, id_endereco_compra: idCompra, id_compra: idCompra },
            }
          : atual,
      ),
    );
    this.salvarEstado();
    return true;
  }

  salvarEndereco(endereco: EnderecoCliente): number {
    this.sincronizarUsuario();
    let idSalvo = endereco.id_endereco;
    let enderecos: EnderecoCliente[];

    if (idSalvo) {
      enderecos = this.enderecos().map((atual) => (atual.id_endereco === idSalvo ? { ...endereco } : atual));
    } else {
      idSalvo = Math.max(0, ...this.enderecos().map((atual) => atual.id_endereco)) + 1;
      enderecos = [...this.enderecos(), { ...endereco, id_endereco: idSalvo }];
    }

    this.enderecos.set(enderecos);
    if (this.enderecoSelecionadoId() === null) this.enderecoSelecionadoId.set(idSalvo);
    this.salvarEstado();
    return idSalvo;
  }

  removerEndereco(idEndereco: number): void {
    this.sincronizarUsuario();
    const enderecos = this.enderecos().filter((item) => item.id_endereco !== idEndereco);
    this.enderecos.set(enderecos);
    if (this.enderecoSelecionadoId() === idEndereco) {
      this.enderecoSelecionadoId.set(enderecos[0]?.id_endereco ?? null);
    }
    this.salvarEstado();
  }

  finalizarCompra(idPagamento = 1): Compra | null {
    this.sincronizarUsuario();
    const itens = this.itensSelecionados();
    const endereco = this.enderecoSelecionado();
    if (itens.length === 0 || !endereco) return null;

    const idCompra = Math.max(Date.now(), ...this.pedidos().map((pedido) => pedido.id_compra + 1));
    const itensCompra: ItemCompra[] = itens.map((item, indice) => ({
      id_item: indice + 1,
      id_compra: idCompra,
      id_produto: item.produto.id_produto,
      quantidade: item.quantidade,
      preco_unidade: item.produto.preco_unidade,
      desconto: item.produto.desconto,
      preco_total_produto: item.produto.preco_final_unidade * item.quantidade,
      nome_produto: item.produto.nome,
      url_img: item.produto.imagens.find((imagem) => imagem.capa)?.url_img ?? item.produto.imagens[0]?.url_img ?? '',
    }));
    const resumo = this.resumoCarrinho();
    const enderecoCompra: EnderecoCompra = {
      ...endereco,
      id_endereco_compra: idCompra,
      id_compra: idCompra,
    };
    const compra: Compra = {
      id_compra: idCompra,
      id_cliente: 1,
      data: this.formatarData(new Date()),
      status: 'Em-aberto',
      valor_total: resumo.total,
      sub_total: resumo.subtotal,
      valor_frete: 0,
      id_pagamento: idPagamento,
      nome_cliente: this.auth.usuario()?.nome ?? 'Cliente',
      endereco: enderecoCompra,
      itens: itensCompra,
    };

    this.pedidos.update((pedidos) => [compra, ...pedidos]);
    const idsComprados = new Set(itens.map((item) => item.id_item));
    this.carrinho.update((atuais) => atuais.filter((item) => !idsComprados.has(item.id_item)));
    this.produtos.update((produtos) => {
      const novosProdutos = produtos.map((produto) => {
        const comprado = itens.find((item) => item.produto.id_produto === produto.id_produto);
        return comprado ? { ...produto, estoque: Math.max(0, produto.estoque - comprado.quantidade) } : produto;
      });
      this.salvarEstoque(novosProdutos);
      return novosProdutos;
    });
    this.atualizarProdutosNoCarrinho();
    this.salvarEstado();
    return compra;
  }

  cancelarPedido(idCompra: number): void {
    this.sincronizarUsuario();
    const pedido = this.pedidos().find((atual) => atual.id_compra === idCompra);
    if (!pedido || pedido.status !== 'Em-aberto') return;

    this.pedidos.update((pedidos) =>
      pedidos.map((pedido) =>
        pedido.id_compra === idCompra && pedido.status === 'Em-aberto'
          ? { ...pedido, status: 'Cancelado' }
          : pedido,
      ),
    );
    this.produtos.update((produtos) => {
      const produtosAtualizados = produtos.map((produto) => {
        const itemPedido = pedido.itens.find((item) => item.id_produto === produto.id_produto);
        return itemPedido ? { ...produto, estoque: produto.estoque + itemPedido.quantidade } : produto;
      });
      this.salvarEstoque(produtosAtualizados);
      return produtosAtualizados;
    });
    this.atualizarProdutosNoCarrinho();
    this.salvarEstado();
  }

  private sincronizarUsuario(): void {
    const email = this.auth.usuario()?.email ?? null;
    if (email === this.emailAtivo) return;

    this.emailAtivo = email;
    const estado = this.lerEstado(email);
    this.carrinho.set(estado.carrinho);
    this.enderecos.set(estado.enderecos);
    this.pedidos.set(estado.pedidos);
    this.enderecoSelecionadoId.set(estado.enderecoSelecionadoId);
  }

  private atualizarProdutosNoCarrinho(): void {
    this.carrinho.update((itens) =>
      itens.map((item) => {
        const produto = this.produtoPorId(item.produto.id_produto);
        if (!produto) return item;
        return {
          ...item,
          produto,
          indisponivel: produto.status !== 'ativo' || produto.estoque <= 0,
        };
      }),
    );
  }

  private lerEstado(email: string | null): EstadoLoja {
    const estadoVazio: EstadoLoja = {
      carrinho: [],
      enderecos: email === 'cliente@fishstore.com' ? ENDERECOS_EXEMPLO.map((endereco) => ({ ...endereco })) : [],
      pedidos: [],
      enderecoSelecionadoId: email === 'cliente@fishstore.com' ? ENDERECOS_EXEMPLO[0]?.id_endereco ?? null : null,
    };
    if (!email || !isPlatformBrowser(this.platformId)) return estadoVazio;

    try {
      const valor = localStorage.getItem(this.chaveUsuario(email));
      if (!valor) return estadoVazio;
      const salvo = JSON.parse(valor) as Partial<EstadoLoja>;
      const enderecos = Array.isArray(salvo.enderecos) ? salvo.enderecos.filter(this.ehEndereco) : estadoVazio.enderecos;
      return {
        carrinho: this.reidratarCarrinho(salvo.carrinho),
        enderecos,
        pedidos: Array.isArray(salvo.pedidos) ? (salvo.pedidos as Compra[]) : [],
        enderecoSelecionadoId:
          typeof salvo.enderecoSelecionadoId === 'number' &&
          enderecos.some((endereco) => endereco.id_endereco === salvo.enderecoSelecionadoId)
            ? salvo.enderecoSelecionadoId
            : enderecos[0]?.id_endereco ?? null,
      };
    } catch {
      return estadoVazio;
    }
  }

  private reidratarCarrinho(valor: unknown): ItemCarrinho[] {
    if (!Array.isArray(valor)) return [];
    return valor.flatMap((itemDesconhecido) => {
      const item = itemDesconhecido as Partial<ItemCarrinho>;
      const idProduto = item.produto?.id_produto;
      const produto = typeof idProduto === 'number' ? this.produtos().find((atual) => atual.id_produto === idProduto) : null;
      if (!produto || typeof item.id_item !== 'number' || typeof item.quantidade !== 'number') return [];
      const quantidade = Math.max(1, Math.floor(item.quantidade));
      return [{
        id_item: item.id_item,
        produto,
        quantidade: produto.estoque > 0 ? Math.min(quantidade, produto.estoque) : quantidade,
        selecionado: item.selecionado === true,
        indisponivel: produto.status !== 'ativo' || produto.estoque <= 0,
      }];
    });
  }

  private lerProdutos(): Produto[] {
    let estoques: Record<string, number> = {};
    if (isPlatformBrowser(this.platformId)) {
      try {
        const valor = localStorage.getItem(ESTOQUE_KEY);
        if (valor) estoques = JSON.parse(valor) as Record<string, number>;
      } catch {
        estoques = {};
      }
    }

    return PRODUTOS_EXEMPLO.map((produto) => ({
      ...produto,
      estoque: typeof estoques[produto.id_produto] === 'number' ? estoques[produto.id_produto] : produto.estoque,
      imagens: [...produto.imagens],
    }));
  }

  private salvarEstoque(produtos: readonly Produto[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const estoques = Object.fromEntries(produtos.map((produto) => [produto.id_produto, produto.estoque]));
      localStorage.setItem(ESTOQUE_KEY, JSON.stringify(estoques));
    } catch {
      // O estoque atualizado continua na memoria desta sessao.
    }
  }

  private salvarEstado(): void {
    this.sincronizarUsuario();
    if (!this.emailAtivo || !isPlatformBrowser(this.platformId)) return;

    try {
      const estado: EstadoLoja = {
        carrinho: this.carrinho(),
        enderecos: this.enderecos(),
        pedidos: this.pedidos(),
        enderecoSelecionadoId: this.enderecoSelecionadoId(),
      };
      localStorage.setItem(this.chaveUsuario(this.emailAtivo), JSON.stringify(estado));
    } catch {
      // Os dados continuam disponiveis em memoria nesta sessao do navegador.
    }
  }

  private chaveUsuario(email: string): string {
    return `fish-store-dados:${encodeURIComponent(email.toLowerCase())}`;
  }

  private ehEndereco(valor: unknown): valor is EnderecoCliente {
    if (typeof valor !== 'object' || valor === null) return false;
    const endereco = valor as Partial<EnderecoCliente>;
    return (
      typeof endereco.id_endereco === 'number' &&
      typeof endereco.cep === 'string' &&
      typeof endereco.cidade === 'string' &&
      typeof endereco.uf === 'string' &&
      typeof endereco.bairro === 'string' &&
      typeof endereco.logradouro === 'string' &&
      typeof endereco.numero === 'string'
    );
  }

  private formatarData(data: Date): string {
    const dia = `${data.getDate()}`.padStart(2, '0');
    const mes = `${data.getMonth() + 1}`.padStart(2, '0');
    return `${dia}-${mes}-${data.getFullYear()}`;
  }
}
