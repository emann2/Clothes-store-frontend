import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Testimonel } from './testimonel';

describe('Testimonel', () => {
  let component: Testimonel;
  let fixture: ComponentFixture<Testimonel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Testimonel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Testimonel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
