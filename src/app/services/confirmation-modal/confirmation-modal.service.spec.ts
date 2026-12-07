import { TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../../testing/test-helpers';

import { ConfirmationModalService } from './confirmation-modal.service';

describe('ConfirmationModalService', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS, ConfirmationModalService] }));

  it('should be created', () => {
    const service: ConfirmationModalService = TestBed.inject(ConfirmationModalService);
    expect(service).toBeTruthy();
  });
});
