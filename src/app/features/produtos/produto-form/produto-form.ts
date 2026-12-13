import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { AdminService, ProdutoPayload } from '../../../core/admin/admin.service';
import { Categoria } from '../../../model/categoria';
import { Produto } from '../../../model/produto';
import { ProdutoImg } from '../../../model/produtoImg';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { PrecoBrlPipe } from '../../../shared/pipes/preco-brl-pipe';
import {
  aplicarErrosDaApi,
  extrairMensagemErroHttp,
  IMAGEM_PADRAO_PRODUTO,
} from '../../../shared/utils/erros-api';
import { validarArquivoImagem } from '../../../shared/utils/imagem-validacao';
import { obrigatorioSemEspacosValidator } from '../../../shared/validators/auth.validators';

export interface ImagemPendente {
  idTemp: number;
  arquivo: File;
  previewUrl: string;
  capa: boolean;
}

export const inteiroNaoNegativoValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = Number(control.value);
  if (!Number.isFinite(valor) || !Number.isInteger(valor) || valor < 0) {
    return { inteiroInvalido: true };
  }
  return null;
};

export const descontoNaoMaiorQuePrecoValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const preco = Number(control.get('preco_unidade')?.value ?? 0);
  const desconto = Number(control.get('desconto')?.value ?? 0);
  if (Number.isFinite(preco) && Number.isFinite(desconto) && desconto > preco) {
    return { descontoMaiorQuePreco: true };
  }
  return null;
};

@Component({
  selector: 'app-produto-form',
  imports: [ReactiveFormsModule, RouterLink, BotaoVoltar, PrecoBrlPipe],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css',
})
export class ProdutoForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly adminService = inject(AdminService);
  private readonly destroyRef = inject(DestroyRef);

  private proximoIdTemp = 1;

  protected readonly form = this.fb.group(
    {
      nome: ['', [obrigatorioSemEspacosValidator, Validators.maxLength(150)]],
      descricao: ['', [Validators.maxLength(500)]],
      preco_unidade: [0, [Validators.required, Validators.min(0), Validators.max(99999999.99)]],
      desconto: [0, [Validators.required, Validators.min(0)]],
      estoque: [0, [Validators.required, Validators.min(0), inteiroNaoNegativoValidator]],
      id_categoria: [0, [Validators.required, Validators.min(1)]],
      status: ['ativo' as 'ativo' | 'inativo', [Validators.required]],
    },
    { validators: descontoNaoMaiorQuePrecoValidator },
  );

  private readonly valoresForm = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  protected readonly idRota = toSignal(
    this.route.paramMap.pipe(
      map((params) => {
        const id = Number(params.get('id'));
        return Number.isInteger(id) && id > 0 ? id : null;
      }),
    ),
    {
      initialValue: (() => {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        return Number.isInteger(id) && id > 0 ? id : null;
      })(),
    },
  );

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly produtoAtual = signal<Produto | null>(null);
  protected readonly imagensExistentes = signal<ProdutoImg[]>([]);
  protected readonly imagensPendentes = signal<ImagemPendente[]>([]);

  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly excluindo = signal(false);
  protected readonly enviandoImagem = signal(false);
  protected readonly erro = signal('');
  protected readonly erroImagem = signal('');
  protected readonly mensagem = signal('');

  protected readonly modoEdicao = computed(() => this.idRota() !== null);

  protected readonly precoFinalPreview = computed(() => {
    const valores = this.valoresForm();
    const preco = Number(valores.preco_unidade) || 0;
    const desconto = Number(valores.desconto) || 0;
    return Math.max(preco - desconto, 0);
  });

  protected readonly imagensExibidas = computed<readonly ProdutoImg[]>(() => {
    if (this.modoEdicao()) {
      return this.imagensExistentes();
    }
    return this.imagensPendentes().map((item) => ({
      id_img_produto: item.idTemp,
      id_produto: 0,
      url_img: item.previewUrl,
      capa: item.capa,
    }));
  });

  constructor() {
    effect(() => {
      const id = this.idRota();
      if (id !== null) {
        this.carregarProduto(id);
      } else {
        this.produtoAtual.set(null);
        this.imagensExistentes.set([]);
        this.form.reset({
          nome: '',
          descricao: '',
          preco_unidade: 0,
          desconto: 0,
          estoque: 0,
          id_categoria: 0,
          status: 'ativo',
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      for (const item of this.imagensPendentes()) {
        this.revogarPreview(item.previewUrl);
      }
    });
  }

  ngOnInit(): void {
    this.carregarCategorias();
  }

  protected alternarStatus(): void {
    const atual = this.form.controls.status.value;
    this.form.controls.status.setValue(atual === 'ativo' ? 'inativo' : 'ativo');
  }

  protected selecionarCategoria(idCategoria: number): void {
    this.form.controls.id_categoria.setValue(idCategoria);
    this.form.controls.id_categoria.markAsTouched();
  }

  protected campoInvalido(campo: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[campo];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  protected mensagemCampo(campo: keyof typeof this.form.controls): string {
    const ctrl = this.form.controls[campo];
    const erroServidor = ctrl.getError('servidor');
    if (typeof erroServidor === 'string' && erroServidor) return erroServidor;
    if (ctrl.hasError('required')) {
      return campo === 'id_categoria' ? 'Selecione uma categoria.' : 'Campo obrigatório.';
    }
    if (ctrl.hasError('maxlength')) return 'Texto excede o tamanho máximo permitido.';
    if (ctrl.hasError('min')) {
      return campo === 'id_categoria'
        ? 'Selecione uma categoria.'
        : 'Valor não pode ser negativo.';
    }
    if (ctrl.hasError('max')) return 'Valor excede o máximo permitido.';
    if (ctrl.hasError('inteiroInvalido')) return 'Informe um número inteiro >= 0.';
    return 'Valor inválido.';
  }

  protected async salvar(): Promise<void> {
    this.erro.set('');
    this.mensagem.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const bruto = this.form.getRawValue();
    const payload: ProdutoPayload = {
      nome: bruto.nome.trim(),
      descricao: bruto.descricao.trim() ? bruto.descricao.trim() : null,
      preco_unidade: Number(bruto.preco_unidade),
      desconto: Number(bruto.desconto),
      id_categoria: Number(bruto.id_categoria),
      estoque: Math.floor(Number(bruto.estoque)),
      status: bruto.status,
    };

    this.salvando.set(true);
    const idProduto = this.idRota();

    if (idProduto !== null) {
      this.adminService.atualizarProduto(idProduto, payload).subscribe({
        next: (produto) => {
          this.produtoAtual.set(produto);
          this.salvando.set(false);
          void this.router.navigateByUrl('/adm/lista-produto');
        },
        error: (err: unknown) => {
          this.salvando.set(false);
          this.erro.set(aplicarErrosDaApi(this.form, err, 'Não foi possível salvar o produto.'));
        },
      });
      return;
    }

    try {
      const criado = await firstValueFrom(this.adminService.criarProduto(payload));
      await this.enviarImagensPendentes(criado.id_produto);
      this.salvando.set(false);
      void this.router.navigateByUrl('/adm/lista-produto');
    } catch (err: unknown) {
      this.salvando.set(false);
      this.erro.set(aplicarErrosDaApi(this.form, err, 'Não foi possível cadastrar o produto.'));
    }
  }

  protected excluirProduto(): void {
    const idProduto = this.idRota();
    if (idProduto === null || this.excluindo()) return;

    const confirmado =
      typeof window === 'undefined' || typeof window.confirm !== 'function'
        ? true
        : window.confirm('Deseja excluir este produto? Produtos com histórico de pedidos serão inativados.');
    if (!confirmado) return;

    this.excluindo.set(true);
    this.erro.set('');
    this.adminService.excluirProduto(idProduto).subscribe({
      next: () => {
        this.excluindo.set(false);
        void this.router.navigateByUrl('/adm/lista-produto');
      },
      error: (err: unknown) => {
        this.excluindo.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível excluir o produto.'));
      },
    });
  }

  protected selecionarArquivoImagem(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    input.value = '';
    if (!arquivo) return;

    this.erroImagem.set('');
    if (this.imagensExibidas().length >= 4) {
      this.erroImagem.set('Limite máximo de 4 imagens por produto.');
      return;
    }

    const erroValidacao = validarArquivoImagem(arquivo);
    if (erroValidacao) {
      this.erroImagem.set(erroValidacao);
      return;
    }

    const idProduto = this.idRota();
    if (idProduto === null) {
      const idTemp = this.proximoIdTemp++;
      const previewUrl =
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(arquivo)
          : IMAGEM_PADRAO_PRODUTO;

      this.imagensPendentes.update((atuais) => [
        ...atuais,
        { idTemp, arquivo, previewUrl, capa: atuais.length === 0 },
      ]);
      return;
    }

    this.enviandoImagem.set(true);
    const ehPrimeira = this.imagensExistentes().length === 0;
    this.adminService.adicionarImagemProduto(idProduto, arquivo, ehPrimeira).subscribe({
      next: () => {
        this.enviandoImagem.set(false);
        this.recarregarImagens(idProduto);
      },
      error: (err: unknown) => {
        this.enviandoImagem.set(false);
        this.erroImagem.set(
          extrairMensagemErroHttp(err, 'Não foi possível enviar a imagem do produto.'),
        );
      },
    });
  }

  protected definirCapa(idImg: number): void {
    this.erroImagem.set('');
    const idProduto = this.idRota();

    if (idProduto === null) {
      this.imagensPendentes.update((atuais) =>
        atuais.map((item) => ({ ...item, capa: item.idTemp === idImg })),
      );
      return;
    }

    this.enviandoImagem.set(true);
    this.adminService.definirImagemCapa(idProduto, idImg).subscribe({
      next: () => {
        this.enviandoImagem.set(false);
        this.recarregarImagens(idProduto);
      },
      error: (err: unknown) => {
        this.enviandoImagem.set(false);
        this.erroImagem.set(
          extrairMensagemErroHttp(err, 'Não foi possível definir a imagem de capa.'),
        );
      },
    });
  }

  protected removerImagem(idImg: number): void {
    this.erroImagem.set('');
    const idProduto = this.idRota();

    if (idProduto === null) {
      this.imagensPendentes.update((atuais) => {
        const removida = atuais.find((item) => item.idTemp === idImg);
        if (removida) this.revogarPreview(removida.previewUrl);

        const restantes = atuais.filter((item) => item.idTemp !== idImg);
        if (restantes.length > 0 && !restantes.some((item) => item.capa)) {
          restantes[0] = { ...restantes[0], capa: true };
        }
        return restantes;
      });
      return;
    }

    this.enviandoImagem.set(true);
    this.adminService.excluirImagemProduto(idProduto, idImg).subscribe({
      next: () => {
        this.enviandoImagem.set(false);
        this.recarregarImagens(idProduto);
      },
      error: (err: unknown) => {
        this.enviandoImagem.set(false);
        this.erroImagem.set(extrairMensagemErroHttp(err, 'Não foi possível remover a imagem.'));
      },
    });
  }

  private carregarCategorias(): void {
    this.adminService.listarCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: (err: unknown) => {
        if (!this.erro()) {
          this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar as categorias.'));
        }
      },
    });
  }

  private carregarProduto(idProduto: number): void {
    this.carregando.set(true);
    this.erro.set('');
    this.adminService.obterProduto(idProduto).subscribe({
      next: (produto) => {
        this.produtoAtual.set(produto);
        this.imagensExistentes.set(produto.imagens);
        this.form.patchValue({
          nome: produto.nome,
          descricao: produto.descricao ?? '',
          preco_unidade: produto.preco_unidade,
          desconto: produto.desconto,
          estoque: produto.estoque,
          id_categoria: produto.id_categoria,
          status: produto.status,
        });
        this.carregando.set(false);
      },
      error: (err: unknown) => {
        this.carregando.set(false);
        this.erro.set(extrairMensagemErroHttp(err, 'Não foi possível carregar o produto.'));
      },
    });
  }

  private recarregarImagens(idProduto: number): void {
    this.adminService.listarImagensProduto(idProduto).subscribe({
      next: (imagens) => this.imagensExistentes.set(imagens),
    });
  }

  private async enviarImagensPendentes(idProduto: number): Promise<void> {
    const fila = [...this.imagensPendentes()].sort((a, b) => Number(b.capa) - Number(a.capa));
    for (const item of fila) {
      await firstValueFrom(
        this.adminService.adicionarImagemProduto(idProduto, item.arquivo, item.capa),
      );
      this.revogarPreview(item.previewUrl);
    }
    this.imagensPendentes.set([]);
  }

  private revogarPreview(url: string): void {
    if (
      url.startsWith('blob:') &&
      typeof URL !== 'undefined' &&
      typeof URL.revokeObjectURL === 'function'
    ) {
      URL.revokeObjectURL(url);
    }
  }
}
