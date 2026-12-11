import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdmHome } from './adm-home';

describe('AdmHome', () => {
  let component: AdmHome;
  let fixture: ComponentFixture<AdmHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmHome],
    }).compileComponents();

    fixture = TestBed.createComponent(AdmHome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
