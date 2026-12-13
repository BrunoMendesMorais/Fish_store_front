import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Categoria } from '../../model/categoria';

@Component({
  selector: 'app-modal-categorias',
  imports: [FormsModule],
  templateUrl: './modal-categorias.html',
  styleUrl: './modal-categorias.css',
  host: {
    '(document:keydown.escape)': 'aoPressionarEscape()',
  },
})
export class ModalCategorias {
  readonly aberto = input<boolean>(false);
  readonly categorias = input<readonly Categoria[]>([]);
  readonly salvando = input<boolean>(false);
  readonly erro = input<string>('');
  readonly mensagem = input<string>('');

  readonly fechar = output<void>();
  readonly criar = output<string>();
  readonly editar = output<{ id_categoria: number; nome: string }>();
  readonly excluir = output<number>();

  protected readonly novaCategoria = signal('');
  protected readonly editandoId = signal<number | null>(null);
  protected readonly nomeEdicao = signal('');
  protected readonly erroLocal = signal('');

  constructor() {
    effect(() => {
      if (!this.aberto()) {
        this.novaCategoria.set('');
        this.editandoId.set(null);
        this.nomeEdicao.set('');
        this.erroLocal.set('');
      }
    });

    effect(() => {
      if (this.mensagem()) {
        this.novaCategoria.set('');
        this.editandoId.set(null);
        this.nomeEdicao.set('');
        this.erroLocal.set('');
      }
    });
  }

  protected aoPressionarEscape(): void {
    if (this.aberto() && !this.salvando()) {
      this.fechar.emit();
    }
  }

  protected aoClicarBackdrop(evento: MouseEvent): void {
    if (evento.target === evento.currentTarget && !this.salvando()) {
      this.fechar.emit();
    }
  }

  protected adicionar(): void {
    const nome = this.novaCategoria().trim();
    if (!nome) {
      this.erroLocal.set('Informe o nome da categoria.');
      return;
    }
    if (nome.length > 100) {
      this.erroLocal.set('O nome da categoria deve ter no máximo 100 caracteres.');
      return;
    }
    if (this.existeCategoriaComNome(nome)) {
      this.erroLocal.set('Já existe uma categoria com esse nome.');
      return;
    }

    this.erroLocal.set('');
    this.criar.emit(nome);
  }

  protected iniciarEdicao(categoria: Categoria): void {
    this.erroLocal.set('');
    this.editandoId.set(categoria.id_categoria);
    this.nomeEdicao.set(categoria.nome);
  }

  protected cancelarEdicao(): void {
    this.editandoId.set(null);
    this.nomeEdicao.set('');
    this.erroLocal.set('');
  }

  protected salvarEdicao(idCategoria: number): void {
    const nome = this.nomeEdicao().trim();
    if (!nome) {
      this.erroLocal.set('Informe o nome da categoria.');
      return;
    }
    if (nome.length > 100) {
      this.erroLocal.set('O nome da categoria deve ter no máximo 100 caracteres.');
      return;
    }
    if (this.existeCategoriaComNome(nome, idCategoria)) {
      this.erroLocal.set('Já existe outra categoria com esse nome.');
      return;
    }

    this.erroLocal.set('');
    this.editar.emit({ id_categoria: idCategoria, nome });
  }

  protected excluirCategoria(idCategoria: number): void {
    this.erroLocal.set('');
    this.excluir.emit(idCategoria);
  }

  private existeCategoriaComNome(nome: string, ignorarId?: number): boolean {
    const normalizado = nome.toLocaleLowerCase('pt-BR');
    return this.categorias().some(
      (cat) =>
        cat.id_categoria !== ignorarId && cat.nome.trim().toLocaleLowerCase('pt-BR') === normalizado,
    );
  }
}
