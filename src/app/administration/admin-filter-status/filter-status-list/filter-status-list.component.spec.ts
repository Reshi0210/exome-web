import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { FilterStatusListComponent } from './filter-status-list.component';

describe('FilterStatusListComponent', () => {
  let component: FilterStatusListComponent;
  let fixture: ComponentFixture<FilterStatusListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ FilterStatusListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterStatusListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
