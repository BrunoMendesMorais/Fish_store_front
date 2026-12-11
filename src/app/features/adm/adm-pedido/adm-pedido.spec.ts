import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdmPedido } from './adm-pedido';

describe('AdmPedido', () => {
  let component: AdmPedido;
  let fixture: ComponentFixture<AdmPedido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmPedido],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmPedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
