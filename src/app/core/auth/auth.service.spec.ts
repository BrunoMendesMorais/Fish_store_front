import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve autenticar via POST /api/login e atualizar signals de sessão', () => {
    service.login('  Cliente@FishStore.com ', 'Cliente@123').subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'cliente@fishstore.com',
      senha: 'Cliente@123',
    });

    req.flush({
      mensagem: 'Login realizado.',
      usuario: {
        id_cliente: 2,
        nome: 'Cliente Fish Store',
        email: 'cliente@fishstore.com',
        telefone: '55 11 9999-9999',
        adm: false,
        ativo: true,
        link_imagem: '/uploads/avatar.png',
      },
    });

    expect(service.autenticado()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(service.usuario()?.id_cliente).toBe(2);
    expect(service.usuario()?.link_imagem).toBe(`${environment.mediaUrl}/uploads/avatar.png`);
    expect(service.rotaInicial).toBe('/');
  });

  it('deve cadastrar via POST /api/usuario com auto-login', () => {
    service
      .cadastrar({
        nome: '  Maria Pescadora ',
        telefone: '55 11 9876-5432',
        email: 'Maria@Teste.com',
        senha: 'SenhaForte123',
      })
      .subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/usuario`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Maria Pescadora',
      email: 'maria@teste.com',
      senha: 'SenhaForte123',
      telefone: '55 11 9876-5432',
    });

    req.flush({
      mensagem: 'Usuário cadastrado.',
      usuario: {
        id_cliente: 3,
        nome: 'Maria Pescadora',
        email: 'maria@teste.com',
        telefone: '55 11 9876-5432',
        adm: false,
        ativo: true,
      },
    });

    expect(service.autenticado()).toBe(true);
    expect(service.usuario()?.email).toBe('maria@teste.com');
  });

  it('deve hidratar sessão no boot via GET /api/usuario/perfil', async () => {
    const promessa = service.hidratarSessao();

    const req = httpMock.expectOne(`${environment.apiUrl}/usuario/perfil`);
    expect(req.request.method).toBe('GET');
    req.flush({
      id_cliente: 1,
      nome: 'Admin',
      email: 'admin@fishstore.com',
      telefone: '55 11 9999-0001',
      adm: true,
      ativo: true,
    });

    await promessa;
    expect(service.autenticado()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.rotaInicial).toBe('/adm');
  });

  it('deve encerrar sessão via POST /api/logout e limpar signal local', () => {
    service.login('cliente@fishstore.com', 'Cliente@123').subscribe();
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

    service.logout().subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/logout`);
    expect(req.request.method).toBe('POST');
    req.flush({ mensagem: 'Sessão encerrada.' });

    expect(service.autenticado()).toBe(false);
    expect(service.usuario()).toBeNull();
  });
});
