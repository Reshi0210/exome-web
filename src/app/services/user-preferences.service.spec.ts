import { TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-helpers';

import { UserPreferencesService } from './user-preferences.service';

describe('UserPreferencesService', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: TEST_PROVIDERS }));

  it('should be created', () => {
    const service: UserPreferencesService = TestBed.inject(UserPreferencesService);
    expect(service).toBeTruthy();
  });
});
