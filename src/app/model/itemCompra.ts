export interface ItemCompra {
  id_item: number;
  id_compra: number;
  id_produto: number;
  quantidade: number;
  preco_unidade: number;
  desconto: number;
  preco_total_produto: number;
  nome_produto: string;
  url_img: string;
}
