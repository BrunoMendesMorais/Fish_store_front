import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { CadastroUsuario } from './cadastro-usuario';

describe('CadastroUsuario', () => {
  let component: CadastroUsuario;
  let fixture: ComponentFixture<CadastroUsuario>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroUsuario],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CadastroUsuario);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve rejeitar telefone fora de 12 dígitos e senha menor que 8 caracteres', () => {
    const cmp = component as unknown as {
      form: {
        setValue(v: { nome: string; telefone: string; email: string; senha: string }): void;
        controls: { telefone: { invalid: boolean }; senha: { invalid: boolean } };
      };
      cadastrar(): void;
    };

    cmp.form.setValue({
      nome: 'Teste',
      telefone: '11999990000',
      email: 'teste@fishstore.com',
      senha: '123456',
    });

    expect(cmp.form.controls.telefone.invalid).toBe(true);
    expect(cmp.form.controls.senha.invalid).toBe(true);

    cmp.cadastrar();
    httpMock.expectNone(`${environment.apiUrl}/usuario`);
  });

  it('deve enviar POST /api/usuario quando os dados atenderem às regras da API', () => {
    const cmp = component as unknown as {
      form: {
        setValue(v: { nome: string; telefone: string; email: string; senha: string }): void;
      };
      cadastrar(): void;
    };

    cmp.form.setValue({
      nome: 'Cliente Novo',
      telefone: '55 11 9876-5432',
      email: 'novo@fishstore.com',
      senha: 'Senha@123',
    });

    cmp.cadastrar();

    const req = httpMock.expectOne(`${environment.apiUrl}/usuario`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Cliente Novo',
      telefone: '55 11 9876-5432',
      email: 'novo@fishstore.com',
      senha: 'Senha@123',
    });

    req.flush({
      mensagem: 'Cadastrado.',
      usuario: {
        id_cliente: 10,
        nome: 'Cliente Novo',
        telefone: '55 11 9876-5432',
        email: 'novo@fishstore.com',
        adm: false,
      },
    });
  });
});
