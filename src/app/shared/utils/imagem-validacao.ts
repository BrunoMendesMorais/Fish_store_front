export const EXTENSOES_IMAGEM_PERMITIDAS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const MIMES_IMAGEM_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const TAMANHO_MAX_IMAGEM_BYTES = 2 * 1024 * 1024;

/**
 * Valida extensão, MIME type e tamanho máximo (2 MB) de arquivos de imagem antes do upload.
 */
export function validarArquivoImagem(arquivo: File): string | null {
  const nomeLower = arquivo.name.toLowerCase();
  const extensaoValida = EXTENSOES_IMAGEM_PERMITIDAS.some((ext) => nomeLower.endsWith(ext));
  const mimeValido = MIMES_IMAGEM_PERMITIDOS.includes(
    arquivo.type as (typeof MIMES_IMAGEM_PERMITIDOS)[number],
  );

  if (!extensaoValida || !mimeValido) {
    return 'Formato inválido. Use apenas .jpg, .jpeg, .png ou .webp.';
  }

  if (arquivo.size > TAMANHO_MAX_IMAGEM_BYTES) {
    return 'A imagem deve ter no máximo 2 MB.';
  }

  return null;
}
