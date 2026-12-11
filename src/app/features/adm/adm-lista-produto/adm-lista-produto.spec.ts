import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdmListaProduto } from './adm-lista-produto';

describe('AdmListaProduto', () => {
  let component: AdmListaProduto;
  let fixture: ComponentFixture<AdmListaProduto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmListaProduto],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmListaProduto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
