import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal, type WritableSignal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categoria } from '../../model/categoria';
import { Compra } from '../../model/compra';
import { EnderecoCliente } from '../../model/enderecoCliente';
import { ItemCarrinho } from '../../model/itemCarrinho';
import { Produto } from '../../model/produto';
import {
  IMAGEM_PADRAO_PRODUTO,
  normalizarCompra,
  normalizarProduto,
  resolverUrlMidia,
} from '../../shared/utils/erros-api';
import { AuthService } from '../auth/auth.service';

export interface ResumoCarrinho {
  subtotal: number;
  desconto: number;
  total: number;
}

export interface CompraDireta {
  produto: Produto;
  quantidade: number;
}

interface ItemCarrinhoApi {
  id_item: number;
  id_cliente: number;
  id_produto: number;
  quantidade: number;
  nome: string;
  preco_unidade: number;
  preco_final_unidade: number;
  desconto: number;
  estoque: number;
  status_produto: 'disponivel' | 'indisponivel';
  subtotal: number;
  subtotal_bruto: number;
  desconto_total: number;
  url_img: string;
}

@Injectable({ providedIn: 'root' })
export class LojaService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = environment.apiUrl;
  private clienteAtivo: number | null = null;
  private carregamentoEnderecosPendente: Promise<void> | null = null;
  private idProdutoSemelhantesAtivo = 0;
  private idProdutoDetalheAtivo = 0;

  readonly produtos = signal<Produto[]>([]);
  readonly produtoDetalhe = signal<Produto | null>(null);
  readonly produtosSemelhantes = signal<Produto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly carrinho = signal<ItemCarrinho[]>([]);
  readonly compraDireta = signal<CompraDireta | null>(null);
  readonly enderecos = signal<EnderecoCliente[]>([]);
  readonly pedidos = signal<Compra[]>([]);
  readonly enderecoSelecionadoId = signal<number | null>(null);

  readonly carregandoProdutos = signal(false);
  readonly erroProdutos = signal<string | null>(null);
  readonly carregandoCategorias = signal(false);
  readonly erroCategorias = signal<string | null>(null);
  readonly carregandoProduto = signal(false);
  readonly erroProduto = signal<string | null>(null);
  readonly carregandoSemelhantes = signal(false);
  readonly carregandoCarrinho = signal(false);
  readonly alterandoCarrinho = signal(false);
  readonly erroCarrinho = signal<string | null>(null);
  readonly carregandoEnderecos = signal(false);
  readonly salvandoEndereco = signal(false);
  readonly erroEnderecos = signal<string | null>(null);
  readonly carregandoPedidos = signal(false);
  readonly carregandoPedido = signal(false);
  readonly finalizandoCompra = signal(false);
  readonly erroPedidos = signal<string | null>(null);

  readonly itensSelecionados = computed(() =>
    this.carrinho().filter((item) => item.selecionado && !item.indisponivel),
  );

  readonly itensCheckout = computed<ItemCarrinho[]>(() => {
    const direta = this.compraDireta();
    if (direta) {
      return [
        {
          id_item: -direta.produto.id_produto,
          produto: direta.produto,
          quantidade: direta.quantidade,
          selecionado: true,
          indisponivel: false,
        },
      ];
    }
    return this.itensSelecionados();
  });

  readonly quantidadeCarrinho = computed(() =>
    this.carrinho().reduce((soma, item) => soma + item.quantidade, 0),
  );

  readonly resumoCarrinho = computed<ResumoCarrinho>(() =>
    this.calcularResumo(this.itensSelecionados()),
  );

  readonly resumoCheckout = computed<ResumoCarrinho>(() =>
    this.calcularResumo(this.itensCheckout()),
  );

  readonly todosSelecionados = computed(() => {
    const disponiveis = this.carrinho().filter((item) => !item.indisponivel);
    return disponiveis.length > 0 && disponiveis.every((item) => item.selecionado);
  });

  readonly enderecoSelecionado = computed(
    () => this.enderecos().find((item) => item.id_endereco === this.enderecoSelecionadoId()) ?? null,
  );

  constructor() {
    effect(() => {
      const clienteId = this.idClienteDaSessao();
      if (clienteId === this.clienteAtivo) return;

      this.clienteAtivo = clienteId;
      this.limparDadosCliente();
      if (clienteId !== null) {
        void this.carregarCarrinho();
        void this.carregarEnderecos();
        void this.carregarPedidos();
      }
    });
  }

  produtoPorId(id: number): Produto | undefined {
    return this.produtos().find((produto) => produto.id_produto === id);
  }

  iniciarCompraDireta(produto: Produto, quantidade = 1): void {
    this.erroPedidos.set(null);
    this.compraDireta.set({
      produto: normalizarProduto(produto),
      quantidade: Math.max(1, Math.floor(quantidade)),
    });
  }

  limparCompraDireta(): void {
    this.compraDireta.set(null);
  }

  async carregarProdutos(): Promise<void> {
    if (this.carregandoProdutos()) return;

    this.produtos.set([]);
    this.carregandoProdutos.set(true);
    this.erroProdutos.set(null);
    try {
      const produtos = await firstValueFrom(this.http.get<Produto[]>(`${this.apiUrl}/produtos`));
      this.produtos.set(Array.isArray(produtos) ? produtos.map(normalizarProduto) : []);
    } catch (erro) {
      this.produtos.set([]);
      this.erroProdutos.set(this.mensagemErro(erro, 'Não foi possível carregar os produtos.'));
    } finally {
      this.carregandoProdutos.set(false);
    }
  }

  async carregarCategorias(): Promise<void> {
    if (this.carregandoCategorias()) return;

    this.categorias.set([]);
    this.carregandoCategorias.set(true);
    this.erroCategorias.set(null);
    try {
      const categorias = await firstValueFrom(this.http.get<Categoria[]>(`${this.apiUrl}/categorias`));
      this.categorias.set(Array.isArray(categorias) ? categorias : []);
    } catch (erro) {
      this.categorias.set([]);
      this.erroCategorias.set(this.mensagemErro(erro, 'Não foi possível carregar as categorias.'));
    } finally {
      this.carregandoCategorias.set(false);
    }
  }

  async carregarProduto(idProduto: number): Promise<Produto | null> {
    this.idProdutoDetalheAtivo = idProduto;
    this.produtoDetalhe.set(null);
    this.carregandoProduto.set(true);
    this.erroProduto.set(null);
    try {
      const resposta = await firstValueFrom(
        this.http.get<Produto>(`${this.apiUrl}/produtos/${idProduto}`),
      );
      const produto = normalizarProduto(resposta);
      this.produtos.update((atuais) => [
        produto,
        ...atuais.filter((atual) => atual.id_produto !== produto.id_produto),
      ]);
      if (this.idProdutoDetalheAtivo === idProduto) this.produtoDetalhe.set(produto);
      return produto;
    } catch (erro) {
      if (this.idProdutoDetalheAtivo === idProduto) {
        this.produtoDetalhe.set(null);
        this.erroProduto.set(this.mensagemErro(erro, 'Não foi possível carregar este produto.'));
      }
      return null;
    } finally {
      if (this.idProdutoDetalheAtivo === idProduto) this.carregandoProduto.set(false);
    }
  }

  async carregarSemelhantes(idProduto: number): Promise<void> {
    this.idProdutoSemelhantesAtivo = idProduto;
    this.produtosSemelhantes.set([]);
    this.carregandoSemelhantes.set(true);
    try {
      const semelhantes = await firstValueFrom(
        this.http.get<Produto[]>(`${this.apiUrl}/produtos/${idProduto}/semelhantes`),
      );
      if (this.idProdutoSemelhantesAtivo === idProduto) {
        this.produtosSemelhantes.set(
          Array.isArray(semelhantes) ? semelhantes.map(normalizarProduto) : [],
        );
      }
    } catch {
      if (this.idProdutoSemelhantesAtivo === idProduto) this.produtosSemelhantes.set([]);
    } finally {
      if (this.idProdutoSemelhantesAtivo === idProduto) this.carregandoSemelhantes.set(false);
    }
  }

  async carregarCarrinho(): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroCarrinho);
    if (clienteId === null) {
      this.carrinho.set([]);
      return;
    }

    this.carregandoCarrinho.set(true);
    this.erroCarrinho.set(null);
    try {
      const resposta = await firstValueFrom(
        this.http.get<ItemCarrinhoApi[]>(`${this.apiUrl}/usuario/${clienteId}/carrinho/itens`),
      );
      const selecaoAtual = new Map(this.carrinho().map((item) => [item.id_item, item.selecionado]));
      this.carrinho.set(
        Array.isArray(resposta)
          ? resposta.map((item) => this.mapearItemCarrinho(item, selecaoAtual.get(item.id_item) ?? true))
          : [],
      );
    } catch (erro) {
      this.carrinho.set([]);
      this.erroCarrinho.set(this.mensagemErro(erro, 'Não foi possível carregar o carrinho.'));
    } finally {
      this.carregandoCarrinho.set(false);
    }
  }

  async adicionarAoCarrinho(idProduto: number, quantidade = 1): Promise<boolean> {
    const clienteId = this.clienteIdObrigatorio(this.erroCarrinho);
    if (clienteId === null) return false;

    this.alterandoCarrinho.set(true);
    this.erroCarrinho.set(null);
    try {
      const item = await firstValueFrom(
        this.http.post<ItemCarrinhoApi>(`${this.apiUrl}/usuario/${clienteId}/carrinho/itens`, {
          id_produto: idProduto,
          quantidade,
        }),
      );
      if (item && typeof item.id_item === 'number') {
        this.carrinho.update((atuais) => {
          const itemMapeado = this.mapearItemCarrinho(item, true);
          return [itemMapeado, ...atuais.filter((atual) => atual.id_item !== item.id_item)];
        });
      } else {
        await this.carregarCarrinho();
      }
      return true;
    } catch (erro) {
      this.erroCarrinho.set(this.mensagemErro(erro, 'Não foi possível adicionar o produto ao carrinho.'));
      return false;
    } finally {
      this.alterandoCarrinho.set(false);
    }
  }

  async definirQuantidade(idItem: number, quantidade: number): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroCarrinho);
    if (clienteId === null) return;

    this.alterandoCarrinho.set(true);
    this.erroCarrinho.set(null);
    try {
      const quantidadeAtualizada = Math.max(1, Math.floor(quantidade));
      await firstValueFrom(
        this.http.patch<void>(`${this.apiUrl}/usuario/${clienteId}/carrinho/itens/${idItem}`, {
          quantidade: quantidadeAtualizada,
        }),
      );
      this.carrinho.update((itens) =>
        itens.map((item) =>
          item.id_item === idItem ? { ...item, quantidade: quantidadeAtualizada } : item,
        ),
      );
    } catch (erro) {
      this.erroCarrinho.set(this.mensagemErro(erro, 'Não foi possível atualizar a quantidade.'));
    } finally {
      this.alterandoCarrinho.set(false);
    }
  }

  alternarSelecao(idItem: number): void {
    this.carrinho.update((itens) =>
      itens.map((item) =>
        item.id_item === idItem && !item.indisponivel
          ? { ...item, selecionado: !item.selecionado }
          : item,
      ),
    );
  }

  selecionarTodos(selecionar: boolean): void {
    this.carrinho.update((itens) =>
      itens.map((item) => (item.indisponivel ? item : { ...item, selecionado: selecionar })),
    );
  }

  async removerDoCarrinho(idItem: number): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroCarrinho);
    if (clienteId === null) return;

    this.alterandoCarrinho.set(true);
    this.erroCarrinho.set(null);
    try {
      await firstValueFrom(
        this.http.delete<void>(`${this.apiUrl}/usuario/${clienteId}/carrinho/itens/${idItem}`),
      );
      this.carrinho.update((itens) => itens.filter((item) => item.id_item !== idItem));
    } catch (erro) {
      this.erroCarrinho.set(this.mensagemErro(erro, 'Não foi possível remover o produto.'));
    } finally {
      this.alterandoCarrinho.set(false);
    }
  }

  selecionarEndereco(idEndereco: number): void {
    if (this.enderecos().some((endereco) => endereco.id_endereco === idEndereco)) {
      this.enderecoSelecionadoId.set(idEndereco);
    }
  }

  async carregarEnderecos(): Promise<void> {
    if (this.carregamentoEnderecosPendente) return this.carregamentoEnderecosPendente;
    const carregamento = this.buscarEnderecosDaApi();
    this.carregamentoEnderecosPendente = carregamento;
    try {
      await carregamento;
    } finally {
      if (this.carregamentoEnderecosPendente === carregamento) {
        this.carregamentoEnderecosPendente = null;
      }
    }
  }

  private async buscarEnderecosDaApi(): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroEnderecos);
    if (clienteId === null) {
      this.enderecos.set([]);
      this.enderecoSelecionadoId.set(null);
      return;
    }

    this.carregandoEnderecos.set(true);
    this.erroEnderecos.set(null);
    try {
      const resposta = await firstValueFrom(
        this.http.get<EnderecoCliente[]>(`${this.apiUrl}/clientes/${clienteId}/enderecos`),
      );
      const enderecos = Array.isArray(resposta) ? resposta : [];
      this.enderecos.set(enderecos);
      if (!enderecos.some((endereco) => endereco.id_endereco === this.enderecoSelecionadoId())) {
        this.enderecoSelecionadoId.set(enderecos[0]?.id_endereco ?? null);
      }
    } catch (erro) {
      this.enderecos.set([]);
      this.enderecoSelecionadoId.set(null);
      this.erroEnderecos.set(this.mensagemErro(erro, 'Não foi possível carregar os endereços.'));
    } finally {
      this.carregandoEnderecos.set(false);
    }
  }

  async salvarEndereco(endereco: EnderecoCliente): Promise<number | null> {
    const clienteId = this.clienteIdObrigatorio(this.erroEnderecos);
    if (clienteId === null) return null;

    this.salvandoEndereco.set(true);
    this.erroEnderecos.set(null);
    const corpo = {
      cep: endereco.cep.replace(/\D/g, ''),
      cidade: endereco.cidade.trim(),
      uf: endereco.uf.trim().toUpperCase(),
      bairro: endereco.bairro.trim(),
      logradouro: endereco.logradouro.trim(),
      numero: endereco.numero.trim(),
    };

    try {
      if (endereco.id_endereco > 0) {
        await firstValueFrom(
          this.http.put<void>(`${this.apiUrl}/clientes/${clienteId}/enderecos/${endereco.id_endereco}`, corpo),
        );
        this.enderecos.update((enderecos) =>
          enderecos.map((atual) =>
            atual.id_endereco === endereco.id_endereco ? { ...atual, ...corpo } : atual,
          ),
        );
        return endereco.id_endereco;
      }

      const criado = await firstValueFrom(
        this.http.post<EnderecoCliente>(`${this.apiUrl}/clientes/${clienteId}/enderecos`, corpo),
      );
      this.enderecos.update((enderecos) => [...enderecos, criado]);
      if (this.enderecoSelecionadoId() === null) this.enderecoSelecionadoId.set(criado.id_endereco);
      return criado.id_endereco;
    } catch (erro) {
      this.erroEnderecos.set(this.mensagemErro(erro, 'Não foi possível salvar o endereço.'));
      return null;
    } finally {
      this.salvandoEndereco.set(false);
    }
  }

  async removerEndereco(idEndereco: number): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroEnderecos);
    if (clienteId === null) return;

    this.erroEnderecos.set(null);
    try {
      await firstValueFrom(
        this.http.delete<void>(`${this.apiUrl}/clientes/${clienteId}/enderecos/${idEndereco}`),
      );
      const enderecos = this.enderecos().filter((item) => item.id_endereco !== idEndereco);
      this.enderecos.set(enderecos);
      if (this.enderecoSelecionadoId() === idEndereco) {
        this.enderecoSelecionadoId.set(enderecos[0]?.id_endereco ?? null);
      }
    } catch (erro) {
      this.erroEnderecos.set(this.mensagemErro(erro, 'Não foi possível remover o endereço.'));
    }
  }

  async finalizarCompra(): Promise<Compra | null> {
    const clienteId = this.clienteIdObrigatorio(this.erroPedidos);
    if (clienteId === null) return null;

    const endereco = this.enderecoSelecionado();
    const direta = this.compraDireta();
    const itens = this.itensCheckout();
    if (!endereco || itens.length === 0) {
      this.erroPedidos.set('Selecione um endereço e pelo menos um produto para finalizar a compra.');
      return null;
    }

    this.finalizandoCompra.set(true);
    this.erroPedidos.set(null);
    try {
      const compra = normalizarCompra(
        await firstValueFrom(
          this.http.post<Compra>(`${this.apiUrl}/usuario/${clienteId}/compras`, {
            id_endereco: endereco.id_endereco,
            itens: itens.map((item) => ({
              id_produto: item.produto.id_produto,
              quantidade: item.quantidade,
            })),
            origem_carrinho: !direta,
          }),
        ),
      );
      this.pedidos.update((pedidos) => [
        compra,
        ...pedidos.filter((pedido) => pedido.id_compra !== compra.id_compra),
      ]);
      this.enderecoSelecionadoId.set(null);
      if (direta) {
        this.limparCompraDireta();
      } else {
        await this.carregarCarrinho();
      }
      await this.carregarProdutos();
      return compra;
    } catch (erro) {
      this.erroPedidos.set(this.mensagemErro(erro, 'Não foi possível finalizar a compra.'));
      return null;
    } finally {
      this.finalizandoCompra.set(false);
    }
  }

  async carregarPedidos(): Promise<void> {
    const clienteId = this.clienteIdObrigatorio(this.erroPedidos);
    if (clienteId === null) {
      this.pedidos.set([]);
      return;
    }

    this.carregandoPedidos.set(true);
    this.erroPedidos.set(null);
    try {
      const resposta = await firstValueFrom(
        this.http.get<Compra[]>(`${this.apiUrl}/usuario/${clienteId}/compras`),
      );
      this.pedidos.set(Array.isArray(resposta) ? resposta.map(normalizarCompra) : []);
    } catch (erro) {
      this.pedidos.set([]);
      this.erroPedidos.set(this.mensagemErro(erro, 'Não foi possível carregar os pedidos.'));
    } finally {
      this.carregandoPedidos.set(false);
    }
  }

  async carregarPedido(idCompra: number): Promise<Compra | null> {
    const clienteId = this.clienteIdObrigatorio(this.erroPedidos);
    if (clienteId === null) return null;

    this.carregandoPedido.set(true);
    this.erroPedidos.set(null);
    try {
      const compra = normalizarCompra(
        await firstValueFrom(this.http.get<Compra>(`${this.apiUrl}/usuario/${clienteId}/compras/${idCompra}`)),
      );
      this.pedidos.update((pedidos) => [
        compra,
        ...pedidos.filter((pedido) => pedido.id_compra !== compra.id_compra),
      ]);
      return compra;
    } catch (erro) {
      this.erroPedidos.set(this.mensagemErro(erro, 'Não foi possível carregar este pedido.'));
      return null;
    } finally {
      this.carregandoPedido.set(false);
    }
  }

  async cancelarPedido(idCompra: number): Promise<boolean> {
    const clienteId = this.clienteIdObrigatorio(this.erroPedidos);
    if (clienteId === null) return false;

    this.erroPedidos.set(null);
    try {
      const compra = normalizarCompra(
        await firstValueFrom(
          this.http.patch<Compra>(`${this.apiUrl}/usuario/${clienteId}/compras/${idCompra}/cancelamento`, {}),
        ),
      );
      this.pedidos.update((pedidos) => [
        compra,
        ...pedidos.filter((pedido) => pedido.id_compra !== compra.id_compra),
      ]);
      await this.carregarProdutos();
      return true;
    } catch (erro) {
      this.erroPedidos.set(this.mensagemErro(erro, 'Não foi possível cancelar o pedido.'));
      return false;
    }
  }

  private calcularResumo(itens: readonly ItemCarrinho[]): ResumoCarrinho {
    const subtotal = itens.reduce((soma, item) => soma + item.produto.preco_unidade * item.quantidade, 0);
    const total = itens.reduce((soma, item) => soma + item.produto.preco_final_unidade * item.quantidade, 0);
    return { subtotal, desconto: Math.max(subtotal - total, 0), total };
  }

  private mapearItemCarrinho(item: ItemCarrinhoApi, selecionado: boolean): ItemCarrinho {
    const produtoExistente = this.produtoPorId(item.id_produto);
    const urlImagem =
      resolverUrlMidia(item.url_img) || produtoExistente?.imagens[0]?.url_img || IMAGEM_PADRAO_PRODUTO;
    const imagens = produtoExistente?.imagens.length
      ? produtoExistente.imagens
      : [{ id_img_produto: item.id_produto, id_produto: item.id_produto, url_img: urlImagem, capa: true }];
    const disponivel = item.status_produto === 'disponivel';
    const produto: Produto = {
      id_produto: item.id_produto,
      nome: item.nome,
      descricao: produtoExistente?.descricao ?? '',
      preco_unidade: item.preco_unidade,
      preco_final_unidade: item.preco_final_unidade,
      desconto: item.desconto,
      id_categoria: produtoExistente?.id_categoria ?? 0,
      estoque: item.estoque,
      status: disponivel ? 'ativo' : 'inativo',
      disponivel,
      imagens,
    };
    return {
      id_item: item.id_item,
      produto,
      quantidade: item.quantidade,
      selecionado,
      indisponivel: !disponivel,
    };
  }

  private clienteIdObrigatorio(erro: WritableSignal<string | null>): number | null {
    const clienteId = this.idClienteDaSessao();
    if (clienteId !== null) return clienteId;

    erro.set('Faça login para continuar.');
    return null;
  }

  private idClienteDaSessao(): number | null {
    const usuario = this.auth.usuario();
    const idCliente = usuario?.id_cliente;
    return typeof idCliente === 'number' && idCliente > 0 ? idCliente : null;
  }

  private mensagemErro(erro: unknown, fallback: string): string {
    if (erro instanceof HttpErrorResponse) {
      if (erro.status === 401) return 'Sua sessão da API expirou. Entre novamente para continuar.';
      const corpo = erro.error as { mensagem?: unknown } | null;
      if (typeof corpo?.mensagem === 'string') return corpo.mensagem;
    }
    return fallback;
  }

  private limparDadosCliente(): void {
    this.carrinho.set([]);
    this.compraDireta.set(null);
    this.enderecos.set([]);
    this.pedidos.set([]);
    this.enderecoSelecionadoId.set(null);
    this.erroCarrinho.set(null);
    this.erroEnderecos.set(null);
    this.erroPedidos.set(null);
  }
}
