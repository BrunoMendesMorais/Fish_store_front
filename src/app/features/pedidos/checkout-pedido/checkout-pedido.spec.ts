import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckoutPedido } from './checkout-pedido';

describe('CheckoutPedido', () => {
  let component: CheckoutPedido;
  let fixture: ComponentFixture<CheckoutPedido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutPedido],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutPedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
