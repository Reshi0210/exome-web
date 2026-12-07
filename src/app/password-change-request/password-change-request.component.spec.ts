import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../testing/test-helpers';

import { PasswordChangeRequestComponent } from './password-change-request.component';

describe('PasswordChangeRequestComponent', () => {
  let component: PasswordChangeRequestComponent;
  let fixture: ComponentFixture<PasswordChangeRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ PasswordChangeRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PasswordChangeRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
