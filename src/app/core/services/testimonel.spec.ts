import { TestBed } from '@angular/core/testing';

import { Testimonel } from './testimonel';

describe('Testimonel', () => {
  let service: Testimonel;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Testimonel);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
