import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../testing/test-helpers';

import { AdminConfrontConfrontGenesComponent } from './admin-confront-confront-genes.component';

describe('AdminConfrontConfrontGenesComponent', () => {
  let component: AdminConfrontConfrontGenesComponent;
  let fixture: ComponentFixture<AdminConfrontConfrontGenesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ AdminConfrontConfrontGenesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminConfrontConfrontGenesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
