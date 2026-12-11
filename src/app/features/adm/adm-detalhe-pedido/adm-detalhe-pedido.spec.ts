import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdmDetalhePedido } from './adm-detalhe-pedido';

describe('AdmDetalhePedido', () => {
  let component: AdmDetalhePedido;
  let fixture: ComponentFixture<AdmDetalhePedido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmDetalhePedido],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmDetalhePedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
