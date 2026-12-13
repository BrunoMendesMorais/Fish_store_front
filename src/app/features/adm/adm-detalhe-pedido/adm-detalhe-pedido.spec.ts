import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Compra } from '../../../model/compra';
import { AdmDetalhePedido } from './adm-detalhe-pedido';

const COMPRA_ABERTA: Compra = {
  id_compra: 42,
  id_cliente: 2,
  data: '2026-12-13T12:00:00.000Z',
  data_entrega: null,
  status: 'Em-aberto',
  valor_total: 180,
  sub_total: 200,
  valor_frete: 0,
  id_pagamento: 1,
  nome_cliente: 'Cliente Fish Store',
  endereco: {
    id_endereco_compra: 1,
    id_compra: 42,
    cep: '01001000',
    cidade: 'São Paulo',
    uf: 'SP',
    bairro: 'Sé',
    logradouro: 'Praça da Sé',
    numero: '100',
  },
  itens: [],
};

describe('AdmDetalhePedido', () => {
  let component: AdmDetalhePedido;
  let fixture: ComponentFixture<AdmDetalhePedido>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmDetalhePedido],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: '42' })),
            snapshot: { paramMap: convertToParamMap({ id: '42' }) },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmDetalhePedido);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/admin/pedidos/42`).flush(COMPRA_ABERTA);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve exibir ações para pedido Em-aberto e enviar PATCH /api/admin/pedidos/:id/status', () => {
    const el = fixture.nativeElement as HTMLElement;
    const botoes = Array.from(el.querySelectorAll('.acoes-pedido button')).map((b) =>
      b.textContent?.trim(),
    );
    expect(botoes).toEqual(['Marcar como Entregue', 'Cancelar pedido']);

    const acesso = component as unknown as {
      atualizarStatus(status: 'Entregue' | 'Cancelado'): void;
      compra(): Compra | null;
    };

    acesso.atualizarStatus('Entregue');
    const req = httpMock.expectOne(`${environment.apiUrl}/admin/pedidos/42/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'Entregue' });
    req.flush({
      ...COMPRA_ABERTA,
      status: 'Entregue',
      data_entrega: '2026-12-13T19:00:00.000Z',
    });

    fixture.detectChanges();
    expect(acesso.compra()?.status).toBe('Entregue');
    expect(el.querySelector('.acoes-pedido')).toBeNull();
  });
});
