import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { FloatingCards } from './floating-cards';

describe('FloatingCards', () => {
  let component: FloatingCards;
  let fixture: ComponentFixture<FloatingCards>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FloatingCards],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FloatingCards);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
