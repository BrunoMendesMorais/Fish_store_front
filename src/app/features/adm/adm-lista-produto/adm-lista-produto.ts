import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/admin/admin.service';
import { LojaService } from '../../../core/loja/loja.service';
import { Categoria } from '../../../model/categoria';
import { Produto } from '../../../model/produto';
import { BarraBusca, ConsultaProdutos } from '../../../shared/barra-busca/barra-busca';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { ModalCategorias } from '../../../shared/modal-categorias/modal-categorias';
import { extrairMensagemErroHttp } from '../../../shared/utils/erros-api';
import { CardProduto } from '../../produtos/card-produto/card-produto';

type FiltroStatusProduto = 'todos' | 'ativo' | 'inativo';

@Component({
  selector: 'app-adm-lista-produto',
  imports: [RouterLink, BotaoVoltar, BarraBusca, CardProduto, ModalCategorias],
  templateUrl: './adm-lista-produto.html',
  styleUrl: './adm-lista-produto.css',
})
export class AdmListaProduto implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly loja = inject(LojaService);

  protected readonly filtrosStatus: readonly { valor: FiltroStatusProduto; rotulo: string }[] = [
    { valor: 'todos', rotulo: 'Todos' },
    { valor: 'ativo', rotulo: 'Ativos' },
    { valor: 'inativo', rotulo: 'Inativos' },
  ];

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly carregando = signal(false);
  protected readonly erro = signal('');

  protected readonly termoBusca = signal('');
  protected readonly categoriaAtivaId = signal<number | null>(null);
  protected readonly filtroStatus = signal<FiltroStatusProduto>('todos');

  protected readonly modalCategoriasAberto = signal(false);
  protected readonly salvandoCategoria = signal(false);
  protected readonly erroCategoria = signal('');
  protected readonly mensagemCategoria = signal('');

  protected readonly produtosFiltrados = computed(() => {
    const status = this.filtroStatus();
    const categoriaId = this.categoriaAtivaId();
    const termo = this.termoBusca().trim().toLocaleLowerCase('pt-BR');

    return this.produtos().filter((produto) => {
      if (status !== 'todos' && produto.status !== status) return false;
      if (categoriaId !== null && produto.id_categoria !== categoriaId) return false;
      if (!termo) return true;
      return `${produto.nome} ${produto.descricao ?? ''}`
        .toLocaleLowerCase('pt-BR')
        .includes(termo);
    });
  });

  ngOnInit(): void {
    this.carregarDados();
  }

  protected carregarDados(): void {
    this.carregando.set(true);
    this.erro.set('');

    this.adminService.listarCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: (err: unknown) => {
        if (!this.erro()) {
          this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar as categorias.'));
        }
      },
    });

    this.adminService.listarProdutos().subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.carregando.set(false);
      },
      error: (err: unknown) => {
        this.produtos.set([]);
        this.carregando.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar os produtos.'));
      },
    });
  }

  protected pesquisar(consulta: ConsultaProdutos): void {
    this.termoBusca.set(consulta.termo);
    this.categoriaAtivaId.set(consulta.categoriaId);
  }

  protected selecionarStatus(status: FiltroStatusProduto): void {
    this.filtroStatus.set(status);
  }

  protected abrirModalCategorias(): void {
    this.erroCategoria.set('');
    this.mensagemCategoria.set('');
    this.modalCategoriasAberto.set(true);
  }

  protected fecharModalCategorias(): void {
    if (this.salvandoCategoria()) return;
    this.modalCategoriasAberto.set(false);
  }

  protected criarCategoria(nome: string): void {
    this.salvandoCategoria.set(true);
    this.erroCategoria.set('');
    this.mensagemCategoria.set('');

    this.adminService.criarCategoria(nome).subscribe({
      next: () => {
        this.salvandoCategoria.set(false);
        this.mensagemCategoria.set('Categoria criada com sucesso.');
        this.recarregarCategoriasEProdutos();
      },
      error: (err: unknown) => {
        this.salvandoCategoria.set(false);
        this.erroCategoria.set(
          extrairMensagemErroHttp(err, 'Não foi possível criar a categoria.'),
        );
      },
    });
  }

  protected editarCategoria(dados: { id_categoria: number; nome: string }): void {
    this.salvandoCategoria.set(true);
    this.erroCategoria.set('');
    this.mensagemCategoria.set('');

    this.adminService.atualizarCategoria(dados.id_categoria, dados.nome).subscribe({
      next: () => {
        this.salvandoCategoria.set(false);
        this.mensagemCategoria.set('Categoria atualizada com sucesso.');
        this.recarregarCategoriasEProdutos();
      },
      error: (err: unknown) => {
        this.salvandoCategoria.set(false);
        this.erroCategoria.set(
          extrairMensagemErroHttp(err, 'Não foi possível atualizar a categoria.'),
        );
      },
    });
  }

  protected excluirCategoria(idCategoria: number): void {
    this.salvandoCategoria.set(true);
    this.erroCategoria.set('');
    this.mensagemCategoria.set('');

    this.adminService.excluirCategoria(idCategoria).subscribe({
      next: () => {
        this.salvandoCategoria.set(false);
        if (this.categoriaAtivaId() === idCategoria) {
          this.categoriaAtivaId.set(null);
        }
        this.mensagemCategoria.set('Categoria excluída com sucesso.');
        this.recarregarCategoriasEProdutos();
      },
      error: (err: unknown) => {
        this.salvandoCategoria.set(false);
        this.erroCategoria.set(
          extrairMensagemErroHttp(
            err,
            'Não foi possível excluir a categoria. Verifique se existem produtos vinculados.',
          ),
        );
      },
    });
  }

  private recarregarCategoriasEProdutos(): void {
    this.adminService.listarCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
    });
    void this.loja.carregarCategorias();
  }
}
