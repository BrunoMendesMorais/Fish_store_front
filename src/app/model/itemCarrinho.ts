import { Produto } from './produto';

export interface ItemCarrinho {
  id_item: number;
  produto: Produto;
  quantidade: number;
  selecionado: boolean;
  indisponivel: boolean;
}
