import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { WhiteListListComponent } from './white-list-list.component';

describe('WhiteListListComponent', () => {
  let component: WhiteListListComponent;
  let fixture: ComponentFixture<WhiteListListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ WhiteListListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhiteListListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
