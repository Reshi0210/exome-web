import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { BlackListListComponent } from './black-list-list.component';

describe('BlackListListComponent', () => {
  let component: BlackListListComponent;
  let fixture: ComponentFixture<BlackListListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ BlackListListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BlackListListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
