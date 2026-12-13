import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { ApiErroResposta } from '../../model/apiErro';

/**
 * Aplica erros de campo retornados pela API nos respectivos FormControls
 * e retorna a mensagem principal amigável para exibição no formulário.
 */
export function aplicarErrosDaApi(
  form: FormGroup,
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
  corpo?.erros?.forEach(({ campo, mensagem }) => {
    const ctrl = form.get(campo);
    if (ctrl) {
      ctrl.setErrors({ ...(ctrl.errors ?? {}), servidor: mensagem });
      ctrl.markAsTouched();
    }
  });

  return typeof corpo?.mensagem === 'string' && corpo.mensagem.trim()
    ? corpo.mensagem
    : fallback;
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
