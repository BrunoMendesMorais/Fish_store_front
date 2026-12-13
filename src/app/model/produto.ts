import { ProdutoImg } from './produtoImg';

export interface Produto {
  id_produto: number;
  nome: string;
  descricao: string;
  preco_unidade: number;
  preco_final_unidade: number;
  desconto: number;
  id_categoria: number;
  estoque: number;
  status: 'ativo' | 'inativo';
  disponivel?: boolean;
  imagens: ProdutoImg[];
}
