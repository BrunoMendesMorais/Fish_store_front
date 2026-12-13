import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ProdutoForm } from './produto-form';

describe('ProdutoForm', () => {
  let component: ProdutoForm;
  let fixture: ComponentFixture<ProdutoForm>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdutoForm],
      providers: [
        provideRouter([{ path: 'adm/lista-produto', component: ProdutoForm }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProdutoForm);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/categorias`).flush([
      { id_categoria: 1, nome: 'Varas' },
      { id_categoria: 2, nome: 'Carretilhas' },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve validar campos, calcular preço final e alternar status', () => {
    const acesso = component as unknown as {
      form: FormGroup;
      precoFinalPreview(): number;
      alternarStatus(): void;
      salvar(): Promise<void>;
    };

    expect(acesso.form.invalid).toBe(true);

    acesso.form.patchValue({
      nome: 'Vara Carbon Pro',
      descricao: 'Ação rápida',
      preco_unidade: 200,
      desconto: 250,
      estoque: 5,
      id_categoria: 1,
      status: 'ativo',
    });
    expect(acesso.form.hasError('descontoMaiorQuePreco')).toBe(true);

    acesso.form.patchValue({ desconto: 40 });
    expect(acesso.form.valid).toBe(true);
    expect(acesso.precoFinalPreview()).toBe(160);

    acesso.alternarStatus();
    expect(acesso.form.get('status')?.value).toBe('inativo');
  });

  it('deve enviar POST /api/produtos sem preco_final_unidade quando válido', async () => {
    const acesso = component as unknown as {
      form: FormGroup;
      salvar(): Promise<void>;
    };

    acesso.form.patchValue({
      nome: '  Molinete Storm  ',
      descricao: 'Rolamentos inox',
      preco_unidade: 350,
      desconto: 50,
      estoque: 12,
      id_categoria: 2,
      status: 'ativo',
    });

    const promessa = acesso.salvar();

    const req = httpMock.expectOne(`${environment.apiUrl}/produtos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Molinete Storm',
      descricao: 'Rolamentos inox',
      preco_unidade: 350,
      desconto: 50,
      id_categoria: 2,
      estoque: 12,
      status: 'ativo',
    });
    expect('preco_final_unidade' in req.request.body).toBe(false);

    req.flush({
      id_produto: 22,
      nome: 'Molinete Storm',
      descricao: 'Rolamentos inox',
      preco_unidade: 350,
      preco_final_unidade: 300,
      desconto: 50,
      id_categoria: 2,
      estoque: 12,
      status: 'ativo',
      imagens: [],
    });

    await promessa;
  });
});
