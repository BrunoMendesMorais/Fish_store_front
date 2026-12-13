import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { ApiErroResposta } from '../../model/apiErro';
import { Compra } from '../../model/compra';
import { Produto } from '../../model/produto';
import { ProdutoImg } from '../../model/produtoImg';

export const IMAGEM_PADRAO_PRODUTO = 'images/produtos/produto-vara.png';

/**
 * Extrai a mensagem principal de erro de uma resposta HTTP da API.
 */
export function extrairMensagemErroHttp(
  err: unknown,
  fallback = 'Não foi possível concluir a operação.',
): string {
  if (!(err instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (err.status === 0) {
    return 'Não foi possível conectar à API. Verifique se o servidor está ativo.';
  }

  const corpo = err.error as ApiErroResposta | null | undefined;
  return typeof corpo?.mensagem === 'string' && corpo.mensagem.trim()
    ? corpo.mensagem
    : fallback;
}

/**
 * Aplica erros de campo retornados pela API nos respectivos FormControls
 * e retorna a mensagem principal amigável para exibição no formulário.
 */
export function aplicarErrosDaApi(
  form: FormGroup,
  err: unknown,
  fallback = 'Não foi possível concluir a operação.',
): string {
  if (err instanceof HttpErrorResponse) {
    const corpo = err.error as ApiErroResposta | null | undefined;
    corpo?.erros?.forEach(({ campo, mensagem }) => {
      const ctrl = form.get(campo);
      if (ctrl) {
        ctrl.setErrors({ ...(ctrl.errors ?? {}), servidor: mensagem });
        ctrl.markAsTouched();
      }
    });
  }

  return extrairMensagemErroHttp(err, fallback);
}

/**
 * Converte caminhos relativos `/uploads/...` retornados pelo backend em URL completa.
 */
export function resolverUrlMidia(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    return `${environment.mediaUrl}${url}`;
  }
  return url;
}

/**
 * Normaliza as imagens de um produto mantendo a capa primeiro e fallback seguro.
 */
export function normalizarImagensProduto(imagens: readonly ProdutoImg[] | null | undefined): ProdutoImg[] {
  if (!Array.isArray(imagens)) return [];
  return [...imagens]
    .map((img) => ({
      ...img,
      capa: Boolean(img.capa),
      url_img: resolverUrlMidia(img.url_img) ?? IMAGEM_PADRAO_PRODUTO,
    }))
    .sort((a, b) => Number(b.capa) - Number(a.capa));
}

/**
 * Normaliza um produto recebido da API garantindo array e URLs completas de imagens.
 */
export function normalizarProduto(produto: Produto): Produto {
  return {
    ...produto,
    imagens: normalizarImagensProduto(produto.imagens),
  };
}

/**
 * Normaliza uma compra recebida da API garantindo itens e URLs completas de mídia.
 */
export function normalizarCompra(compra: Compra): Compra {
  const itens = Array.isArray(compra.itens)
    ? compra.itens.map((item) => ({
        ...item,
        url_img: resolverUrlMidia(item.url_img) ?? IMAGEM_PADRAO_PRODUTO,
      }))
    : [];

  return {
    ...compra,
    itens,
  };
}
