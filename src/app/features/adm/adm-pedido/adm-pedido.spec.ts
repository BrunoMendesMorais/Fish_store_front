import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AdmPedido } from './adm-pedido';

describe('AdmPedido', () => {
  let component: AdmPedido;
  let fixture: ComponentFixture<AdmPedido>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmPedido],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmPedido);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/admin/pedidos`).flush([]);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve filtrar pedidos por status chamando GET /api/admin/pedidos?status=Em-aberto', () => {
    const acesso = component as unknown as {
      selecionarFiltro(filtro: 'Todos' | 'Em-aberto' | 'Entregue' | 'Cancelado'): void;
      pedidos(): { id_compra: number }[];
    };

    acesso.selecionarFiltro('Em-aberto');

    const req = httpMock.expectOne(
      (r) => r.url === `${environment.apiUrl}/admin/pedidos` && r.params.get('status') === 'Em-aberto',
    );
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        id_compra: 9,
        id_cliente: 2,
        data: '2026-12-13T12:00:00.000Z',
        data_entrega: null,
        status: 'Em-aberto',
        valor_total: 150,
        sub_total: 150,
        valor_frete: 0,
        id_pagamento: 1,
        nome_cliente: 'João',
        endereco: {
          id_endereco_compra: 1,
          id_compra: 9,
          cep: '01001000',
          cidade: 'São Paulo',
          uf: 'SP',
          bairro: 'Centro',
          logradouro: 'Rua 1',
          numero: '50',
        },
        itens: [],
      },
    ]);

    expect(acesso.pedidos().length).toBe(1);
    expect(acesso.pedidos()[0].id_compra).toBe(9);
  });
});
