import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categoria } from '../../model/categoria';
import { Compra, StatusCompra } from '../../model/compra';
import { Produto } from '../../model/produto';
import { ProdutoImg } from '../../model/produtoImg';
import {
  IMAGEM_PADRAO_PRODUTO,
  normalizarCompra,
  normalizarImagensProduto,
  normalizarProduto,
  resolverUrlMidia,
} from '../../shared/utils/erros-api';
import { LojaService } from '../loja/loja.service';

export interface ProdutoPayload {
  nome: string;
  descricao: string | null;
  preco_unidade: number;
  desconto: number;
  id_categoria: number;
  estoque: number;
  status: 'ativo' | 'inativo';
}

export interface FiltrosAdminProdutos {
  busca?: string;
  id_categoria?: number | null;
  status?: 'ativo' | 'inativo' | null;
}

export interface RespostaExclusaoProduto {
  mensagem?: string;
  inativado?: boolean;
}

type RespostaEnvelopada<T, K extends string> = T | ({ [P in K]?: T } & { mensagem?: string });

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly loja = inject(LojaService);
  private readonly apiUrl = environment.apiUrl;

  listarCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias`).pipe(
      map((res) => (Array.isArray(res) ? res : [])),
      tap((categorias) => this.loja.categorias.set(categorias)),
    );
  }

  criarCategoria(nome: string): Observable<Categoria> {
    return this.http
      .post<RespostaEnvelopada<Categoria, 'categoria'>>(`${this.apiUrl}/categorias`, {
        nome: nome.trim(),
      })
      .pipe(map((res) => this.extrairObjeto(res, 'categoria')));
  }

  atualizarCategoria(idCategoria: number, nome: string): Observable<Categoria> {
    return this.http
      .put<RespostaEnvelopada<Categoria, 'categoria'>>(
        `${this.apiUrl}/categorias/${idCategoria}`,
        { nome: nome.trim() },
      )
      .pipe(map((res) => this.extrairObjeto(res, 'categoria')));
  }

  excluirCategoria(idCategoria: number): Observable<void> {
    return this.http
      .delete<unknown>(`${this.apiUrl}/categorias/${idCategoria}`)
      .pipe(map(() => undefined));
  }

  listarProdutos(filtros?: FiltrosAdminProdutos): Observable<Produto[]> {
    let params = new HttpParams();
    if (filtros?.busca?.trim()) {
      params = params.set('busca', filtros.busca.trim());
    }
    if (filtros?.id_categoria) {
      params = params.set('id_categoria', String(filtros.id_categoria));
    }
    if (filtros?.status) {
      params = params.set('status', filtros.status);
    }

    return this.http.get<Produto[]>(`${this.apiUrl}/admin/produtos`, { params }).pipe(
      map((res) => (Array.isArray(res) ? res.map(normalizarProduto) : [])),
    );
  }

  obterProduto(idProduto: number): Observable<Produto> {
    return this.http
      .get<Produto>(`${this.apiUrl}/admin/produtos/${idProduto}`)
      .pipe(map(normalizarProduto));
  }

  criarProduto(payload: ProdutoPayload): Observable<Produto> {
    return this.http
      .post<RespostaEnvelopada<Produto, 'produto'>>(
        `${this.apiUrl}/produtos`,
        this.sanitizarPayloadProduto(payload),
      )
      .pipe(map((res) => normalizarProduto(this.extrairObjeto(res, 'produto'))));
  }

  atualizarProduto(idProduto: number, payload: ProdutoPayload): Observable<Produto> {
    return this.http
      .put<RespostaEnvelopada<Produto, 'produto'>>(
        `${this.apiUrl}/produtos/${idProduto}`,
        this.sanitizarPayloadProduto(payload),
      )
      .pipe(map((res) => normalizarProduto(this.extrairObjeto(res, 'produto'))));
  }

  alterarStatusProduto(idProduto: number, status: 'ativo' | 'inativo'): Observable<Produto> {
    return this.http
      .patch<RespostaEnvelopada<Produto, 'produto'>>(
        `${this.apiUrl}/produtos/${idProduto}/status`,
        { status },
      )
      .pipe(map((res) => normalizarProduto(this.extrairObjeto(res, 'produto'))));
  }

  alterarEstoqueProduto(idProduto: number, estoque: number): Observable<Produto> {
    return this.http
      .patch<RespostaEnvelopada<Produto, 'produto'>>(
        `${this.apiUrl}/produtos/${idProduto}/estoque`,
        { estoque: Math.max(0, Math.floor(estoque)) },
      )
      .pipe(map((res) => normalizarProduto(this.extrairObjeto(res, 'produto'))));
  }

  excluirProduto(idProduto: number): Observable<RespostaExclusaoProduto> {
    return this.http.delete<RespostaExclusaoProduto>(`${this.apiUrl}/produtos/${idProduto}`);
  }

  listarImagensProduto(idProduto: number): Observable<ProdutoImg[]> {
    return this.http
      .get<ProdutoImg[]>(`${this.apiUrl}/produtos/${idProduto}/imagens`)
      .pipe(map((res) => normalizarImagensProduto(res)));
  }

  adicionarImagemProduto(idProduto: number, arquivo: File, capa: boolean): Observable<ProdutoImg> {
    const formData = new FormData();
    formData.append('imagem', arquivo);
    formData.append('capa', String(capa));

    return this.http
      .post<RespostaEnvelopada<ProdutoImg, 'imagem'>>(
        `${this.apiUrl}/produtos/${idProduto}/imagens`,
        formData,
      )
      .pipe(
        map((res) => {
          const imagem = this.extrairObjeto(res, 'imagem');
          return {
            ...imagem,
            capa: Boolean(imagem.capa),
            url_img: resolverUrlMidia(imagem.url_img) ?? IMAGEM_PADRAO_PRODUTO,
          };
        }),
      );
  }

  definirImagemCapa(idProduto: number, idImg: number): Observable<unknown> {
    return this.http.patch<unknown>(
      `${this.apiUrl}/produtos/${idProduto}/imagens/${idImg}/capa`,
      {},
    );
  }

  excluirImagemProduto(idProduto: number, idImg: number): Observable<unknown> {
    return this.http.delete<unknown>(`${this.apiUrl}/produtos/${idProduto}/imagens/${idImg}`);
  }

  listarPedidos(status?: StatusCompra | null): Observable<Compra[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<Compra[]>(`${this.apiUrl}/admin/pedidos`, { params }).pipe(
      map((res) => (Array.isArray(res) ? res.map(normalizarCompra) : [])),
    );
  }

  obterPedido(idCompra: number): Observable<Compra> {
    return this.http
      .get<Compra>(`${this.apiUrl}/admin/pedidos/${idCompra}`)
      .pipe(map(normalizarCompra));
  }

  atualizarStatusPedido(
    idCompra: number,
    status: 'Entregue' | 'Cancelado',
  ): Observable<Compra> {
    return this.http
      .patch<Compra | { pedido?: Compra; compra?: Compra }>(
        `${this.apiUrl}/admin/pedidos/${idCompra}/status`,
        { status },
      )
      .pipe(
        map((res) => {
          if (typeof res === 'object' && res !== null) {
            if ('pedido' in res && res.pedido) return normalizarCompra(res.pedido);
            if ('compra' in res && res.compra) return normalizarCompra(res.compra);
          }
          return normalizarCompra(res as Compra);
        }),
      );
  }

  private sanitizarPayloadProduto(payload: ProdutoPayload): ProdutoPayload {
    const descricao = payload.descricao?.trim() ?? '';
    return {
      nome: payload.nome.trim(),
      descricao: descricao ? descricao : null,
      preco_unidade: Number(payload.preco_unidade),
      desconto: Number(payload.desconto),
      id_categoria: Number(payload.id_categoria),
      estoque: Math.max(0, Math.floor(Number(payload.estoque))),
      status: payload.status,
    };
  }

  private extrairObjeto<T extends object, K extends string>(
    res: RespostaEnvelopada<T, K>,
    chave: K,
  ): T {
    if (typeof res === 'object' && res !== null && chave in res) {
      const interno = (res as Record<string, T | undefined>)[chave];
      if (interno) return interno;
    }
    return res as T;
  }
}
