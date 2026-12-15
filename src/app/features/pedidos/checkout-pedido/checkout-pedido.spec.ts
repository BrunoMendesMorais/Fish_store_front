import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CheckoutPedido } from './checkout-pedido';

describe('CheckoutPedido', () => {
  let component: CheckoutPedido;
  let fixture: ComponentFixture<CheckoutPedido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutPedido],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutPedido);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
