import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AdmListaProduto } from './adm-lista-produto';

describe('AdmListaProduto', () => {
  let component: AdmListaProduto;
  let fixture: ComponentFixture<AdmListaProduto>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmListaProduto],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmListaProduto);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/categorias`).flush([
      { id_categoria: 1, nome: 'Varas' },
    ]);
    httpMock.expectOne(`${environment.apiUrl}/admin/produtos`).flush([
      {
        id_produto: 1,
        nome: 'Vara Gold',
        descricao: 'Pesca pesada',
        preco_unidade: 200,
        preco_final_unidade: 180,
        desconto: 20,
        id_categoria: 1,
        estoque: 3,
        status: 'inativo',
        imagens: [],
      },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar produtos admin incluindo inativos e criar/excluir categorias via modal', () => {
    const acesso = component as unknown as {
      produtosFiltrados(): { id_produto: number }[];
      criarCategoria(nome: string): void;
      excluirCategoria(id: number): void;
      erroCategoria(): string;
    };

    expect(acesso.produtosFiltrados().length).toBe(1);

    acesso.criarCategoria('Iscas');
    const reqPost = httpMock.expectOne(`${environment.apiUrl}/categorias`);
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body).toEqual({ nome: 'Iscas' });
    reqPost.flush({ id_categoria: 2, nome: 'Iscas' });

    // Recarregamentos disparam AdminService.listarCategorias e LojaService.carregarCategorias
    httpMock
      .match(`${environment.apiUrl}/categorias`)
      .forEach((req) => req.flush([{ id_categoria: 1, nome: 'Varas' }, { id_categoria: 2, nome: 'Iscas' }]));

    acesso.excluirCategoria(1);
    const reqDel = httpMock.expectOne(`${environment.apiUrl}/categorias/1`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(
      { mensagem: 'Categoria possui produtos vinculados.' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(acesso.erroCategoria()).toBe('Categoria possui produtos vinculados.');
  });
});
