export interface Usuario {
  id_cliente: number;
  email: string;
  nome: string;
  telefone: string;
  adm: boolean;
  ativo?: boolean;
  link_imagem?: string | null;
}
