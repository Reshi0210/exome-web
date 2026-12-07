import { TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-helpers';

import { AdminUsersService } from './admin-users.service';

describe('AdminUsersService', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: TEST_PROVIDERS }));

  it('should be created', () => {
    const service: AdminUsersService = TestBed.inject(AdminUsersService);
    expect(service).toBeTruthy();
  });
});
