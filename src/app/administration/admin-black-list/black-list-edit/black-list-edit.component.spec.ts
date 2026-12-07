import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { BlackListEditComponent } from './black-list-edit.component';

describe('BlackListEditComponent', () => {
  let component: BlackListEditComponent;
  let fixture: ComponentFixture<BlackListEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ BlackListEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BlackListEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
