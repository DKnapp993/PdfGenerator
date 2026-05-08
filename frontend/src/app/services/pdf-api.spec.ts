import { TestBed } from '@angular/core/testing';

import { PdfApi } from './pdf-api';

describe('PdfApi', () => {
  let service: PdfApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdfApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
