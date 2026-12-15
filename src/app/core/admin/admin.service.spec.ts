import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar, criar e excluir categorias na API', () => {
    service.listarCategorias().subscribe((categorias) => {
      expect(categorias.length).toBe(1);
      expect(categorias[0].nome).toBe('Varas');
    });
    const reqList = httpMock.expectOne(`${environment.apiUrl}/categorias`);
    expect(reqList.request.method).toBe('GET');
    reqList.flush([{ id_categoria: 1, nome: 'Varas' }]);

    service.criarCategoria('  Iscas Artificiais  ').subscribe((criada) => {
      expect(criada.id_categoria).toBe(2);
      expect(criada.nome).toBe('Iscas Artificiais');
    });
    const reqPost = httpMock.expectOne(`${environment.apiUrl}/categorias`);
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body).toEqual({ nome: 'Iscas Artificiais' });
    reqPost.flush({
      mensagem: 'Categoria criada.',
      categoria: { id_categoria: 2, nome: 'Iscas Artificiais' },
    });

    service.excluirCategoria(2).subscribe();
    const reqDel = httpMock.expectOne(`${environment.apiUrl}/categorias/2`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush({ mensagem: 'Excluída.' });
  });

  it('deve listar produtos admin com filtros e normalizar URLs /uploads/...', () => {
    service
      .listarProdutos({ busca: 'carretilha', id_categoria: 3, status: 'inativo' })
      .subscribe((produtos) => {
        expect(produtos.length).toBe(1);
        expect(produtos[0].imagens[0].url_img).toBe(
          `${environment.mediaUrl}/uploads/carretilha.png`,
        );
      });

    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiUrl}/admin/produtos` &&
        r.params.get('busca') === 'carretilha' &&
        r.params.get('id_categoria') === '3' &&
        r.params.get('status') === 'inativo',
    );
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        id_produto: 10,
        nome: 'Carretilha X',
        descricao: 'Leve',
        preco_unidade: 250,
        preco_final_unidade: 200,
        desconto: 50,
        id_categoria: 3,
        estoque: 0,
        status: 'inativo',
        imagens: [
          {
            id_img_produto: 1,
            id_produto: 10,
            url_img: '/uploads/carretilha.png',
            capa: true,
          },
        ],
      },
    ]);
  });

  it('deve criar produto sem enviar preco_final_unidade no payload', () => {
    service
      .criarProduto({
        nome: '  Vara Telescópica ',
        descricao: '  Fibra de carbono ',
        preco_unidade: 300,
        desconto: 25,
        id_categoria: 1,
        estoque: 8,
        status: 'ativo',
      })
      .subscribe((produto) => {
        expect(produto.id_produto).toBe(15);
      });

    const req = httpMock.expectOne(`${environment.apiUrl}/produtos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Vara Telescópica',
      descricao: 'Fibra de carbono',
      preco_unidade: 300,
      desconto: 25,
      id_categoria: 1,
      estoque: 8,
      status: 'ativo',
    });
    expect('preco_final_unidade' in req.request.body).toBe(false);
    req.flush({
      id_produto: 15,
      nome: 'Vara Telescópica',
      descricao: 'Fibra de carbono',
      preco_unidade: 300,
      preco_final_unidade: 275,
      desconto: 25,
      id_categoria: 1,
      estoque: 8,
      status: 'ativo',
      imagens: [],
    });
  });

  it('deve enviar FormData com imagem e capa em POST /api/produtos/:id/imagens', () => {
    const arquivo = new File(['conteudo'], 'foto.png', { type: 'image/png' });
    service.adicionarImagemProduto(15, arquivo, true).subscribe((img) => {
      expect(img.capa).toBe(true);
      expect(img.url_img).toBe(`${environment.mediaUrl}/uploads/foto.png`);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/produtos/15/imagens`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBe(true);
    const body = req.request.body as FormData;
    expect(body.get('imagem')).toBe(arquivo);
    expect(body.get('capa')).toBe('true');

    req.flush({
      id_img_produto: 99,
      id_produto: 15,
      url_img: '/uploads/foto.png',
      capa: true,
    });
  });

  it('deve atualizar status do pedido admin via PATCH /api/admin/pedidos/:id/status', () => {
    service.atualizarStatusPedido(7, 'Entregue').subscribe((compra) => {
      expect(compra.status).toBe('Entregue');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/pedidos/7/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'Entregue' });
    req.flush({
      id_compra: 7,
      id_cliente: 2,
      data: '2026-12-13T15:00:00.000Z',
      data_entrega: '2026-12-13T18:00:00.000Z',
      status: 'Entregue',
      valor_total: 100,
      sub_total: 100,
      valor_frete: 0,
      id_pagamento: 1,
      nome_cliente: 'Cliente',
      endereco: {
        id_endereco_compra: 1,
        id_compra: 7,
        cep: '01001000',
        cidade: 'São Paulo',
        uf: 'SP',
        bairro: 'Sé',
        logradouro: 'Praça da Sé',
        numero: '10',
      },
      itens: [],
    });
  });
});
