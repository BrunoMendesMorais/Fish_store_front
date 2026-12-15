import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PedidosLista } from './pedidos-lista';

describe('PedidosLista', () => {
  let component: PedidosLista;
  let fixture: ComponentFixture<PedidosLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PedidosLista],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PedidosLista);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
