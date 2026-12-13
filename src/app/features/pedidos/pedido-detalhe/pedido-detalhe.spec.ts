import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PedidoDetalhe } from './pedido-detalhe';

describe('PedidoDetalhe', () => {
  let component: PedidoDetalhe;
  let fixture: ComponentFixture<PedidoDetalhe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PedidoDetalhe],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PedidoDetalhe);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
