import { TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../../../testing/test-helpers';

import { AuthorizationInterceptorService } from './authorization-interceptor.service';

describe('AuthorizationInterceptorService', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS, AuthorizationInterceptorService] }));

  it('should be created', () => {
    const service: AuthorizationInterceptorService = TestBed.inject(AuthorizationInterceptorService);
    expect(service).toBeTruthy();
  });
});
