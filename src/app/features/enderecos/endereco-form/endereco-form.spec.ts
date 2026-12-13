import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import { EnderecoForm } from './endereco-form';

describe('EnderecoForm', () => {
  let component: EnderecoForm;
  let fixture: ComponentFixture<EnderecoForm>;
  let httpMock: HttpTestingController;
  let auth: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnderecoForm],
      providers: [
        provideRouter([{ path: 'usuario/enderecos', component: EnderecoForm }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    auth = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EnderecoForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve validar CEP/UF e enviar POST ao salvar endereço válido', async () => {
    auth.login('cliente@fishstore.com', 'Cliente@123').subscribe();
    httpMock.expectOne(`${environment.apiUrl}/login`).flush({
      mensagem: 'OK',
      usuario: {
        id_cliente: 2,
        nome: 'Cliente',
        email: 'cliente@fishstore.com',
        telefone: '55 11 9999-9999',
        adm: false,
      },
    });
    // Effect do LojaService dispara carregamentos iniciais
    httpMock.match(() => true).forEach((req) => req.flush([]));

    const acesso = component as unknown as {
      atualizarEndereco(dados: {
        cep?: string;
        cidade?: string;
        uf?: string;
        bairro?: string;
        logradouro?: string;
        numero?: string;
      }): void;
      salvar(): Promise<void>;
      erro(): string;
    };

    acesso.atualizarEndereco({
      cep: '123',
      cidade: 'São Paulo',
      uf: 'SP',
      bairro: 'Centro',
      logradouro: 'Rua A',
      numero: '10',
    });
    await acesso.salvar();
    expect(acesso.erro()).toContain('CEP válido');

    acesso.atualizarEndereco({ cep: '01001-000' });
    const promessa = acesso.salvar();

    const req = httpMock.expectOne(`${environment.apiUrl}/clientes/2/enderecos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      cep: '01001000',
      cidade: 'São Paulo',
      uf: 'SP',
      bairro: 'Centro',
      logradouro: 'Rua A',
      numero: '10',
    });
    req.flush({
      id_endereco: 10,
      id_cliente: 2,
      cep: '01001000',
      cidade: 'São Paulo',
      uf: 'SP',
      bairro: 'Centro',
      logradouro: 'Rua A',
      numero: '10',
    });

    await promessa;
    expect(acesso.erro()).toBe('');
  });
});
