import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EnderecosLista } from './enderecos-lista';

describe('EnderecosLista', () => {
  let component: EnderecosLista;
  let fixture: ComponentFixture<EnderecosLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnderecosLista],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(EnderecosLista);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
