export interface ApiErroCampo {
  campo: string;
  mensagem: string;
}

export interface ApiErroResposta {
  timestamp?: string;
  status?: number;
  codigo?: string;
  mensagem?: string;
  erros?: ApiErroCampo[];
}
