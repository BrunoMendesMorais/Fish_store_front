import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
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

  it('não deve chamar API quando formulário for inválido', () => {
    (component as unknown as { entrar(): void }).entrar();
    httpMock.expectNone(`${environment.apiUrl}/login`);
  });

  it('deve enviar POST /api/login quando e-mail e senha forem válidos', () => {
    const form = (component as unknown as { form: { setValue(v: { email: string; senha: string }): void } }).form;
    form.setValue({ email: 'cliente@fishstore.com', senha: 'Cliente@123' });

    (component as unknown as { entrar(): void }).entrar();

    const req = httpMock.expectOne(`${environment.apiUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'cliente@fishstore.com',
      senha: 'Cliente@123',
    });

    req.flush({
      mensagem: 'OK',
      usuario: {
        id_cliente: 2,
        nome: 'Cliente',
        email: 'cliente@fishstore.com',
        telefone: '55 11 9999-9999',
        adm: false,
      },
    });
  });
});
